import { GoogleGenerativeAI, type GenerateContentRequest, type ModelParams } from "@google/generative-ai";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

const MODEL = process.env.GEMINI_MODEL || "gemini-3.6-flash";

// When Google says a model is busy (503 "high demand") or rate-limited (429),
// we wait a moment and try again, then fall back to lighter models that are
// usually less busy. Override the backup list with GEMINI_FALLBACK_MODELS
// (comma separated) in .env.
const FALLBACK_MODELS = (process.env.GEMINI_FALLBACK_MODELS || "gemini-3.5-flash-lite,gemini-3.1-flash-lite")
  .split(",")
  .map((m) => m.trim())
  .filter(Boolean);

function isBusyError(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  return /\b(503|429|500|502|504)\b|overloaded|high demand|unavailable|resource.?exhausted|fetch failed|timed? ?out/i.test(msg);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Runs one Gemini request with retries and backup models. `primary` is the
 * first model to try; the rest come from FALLBACK_MODELS. Errors that are not
 * about load (bad key, bad request) are thrown straight away.
 */
export async function geminiGenerate(
  request: GenerateContentRequest | string,
  options: Omit<ModelParams, "model"> & { primary?: string } = {}
): Promise<string> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not set.");
  const { primary = MODEL, ...params } = options;
  const models = Array.from(new Set([primary, ...FALLBACK_MODELS]));
  const genAI = new GoogleGenerativeAI(key);

  let lastErr: unknown;
  for (let i = 0; i < models.length; i++) {
    // Two tries on the main model (short pause between), one on each backup.
    const tries = i === 0 ? 2 : 1;
    for (let t = 0; t < tries; t++) {
      try {
        const model = genAI.getGenerativeModel({ ...params, model: models[i] });
        const result = await model.generateContent(request);
        const text = result.response.text();
        if (text.trim()) return text;
        lastErr = new Error(`Empty reply from ${models[i]}`);
      } catch (err) {
        lastErr = err;
        if (!isBusyError(err)) throw err;
        console.warn(`[gemini] ${models[i]} busy, ${t + 1 < tries ? "retrying" : "trying next model"}`);
      }
      if (t + 1 < tries) await sleep(1200);
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Gemini is not available right now.");
}

// Low-level text generation.
export async function generateText(prompt: string): Promise<string> {
  return geminiGenerate(prompt);
}

// Result type the AI routes return to the client so it can react (e.g. show a
// "buy credits" prompt when out).
export type AiToolResult =
  | { ok: true; result: string; creditsLeft: number }
  | { ok: false; reason: "AUTH"; }
  | { ok: false; reason: "NO_CREDITS"; };

// Credit-aware runner used by every AI tool route:
// - requires login (guests get reason AUTH → client shows sign-up prompt)
// - requires >=1 credit (else NO_CREDITS → client shows buy prompt)
// - deducts exactly 1 credit, then generates
export async function runAiTool(prompt: string): Promise<AiToolResult> {
  const session = getSession();
  if (!session) return { ok: false, reason: "AUTH" };

  const user = await prisma.user.findUnique({ where: { id: session.userId }, select: { aiCredits: true } });
  if (!user || user.aiCredits < 1) return { ok: false, reason: "NO_CREDITS" };

  // Deduct first (atomic) so a burst of requests can't over-spend.
  const updated = await prisma.user.update({
    where: { id: session.userId },
    data: { aiCredits: { decrement: 1 } },
    select: { aiCredits: true },
  });

  try {
    const result = await generateText(prompt);
    return { ok: true, result, creditsLeft: updated.aiCredits };
  } catch (err) {
    // Generation failed — refund the credit so the user isn't charged for nothing.
    await prisma.user.update({ where: { id: session.userId }, data: { aiCredits: { increment: 1 } } });
    if (isBusyError(err)) {
      throw new Error("The AI is very busy right now. Please try again in a minute. Your credit was not used.");
    }
    throw err;
  }
}
