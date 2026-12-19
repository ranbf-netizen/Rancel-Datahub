import { NextResponse } from "next/server";
import { runAiTool } from "@/lib/gemini";
import { field, businessNamePrompt } from "@/lib/aiPrompts";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!field(body, "industry")) return NextResponse.json({ error: "Please describe your business or industry." }, { status: 400 });
    const out = await runAiTool(businessNamePrompt(body));
    if (!out.ok) {
      const status = out.reason === "AUTH" ? 401 : 402;
      return NextResponse.json({ error: out.reason }, { status });
    }
    return NextResponse.json({ result: out.result, creditsLeft: out.creditsLeft });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
