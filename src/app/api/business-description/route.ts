import { NextResponse } from "next/server";
import { runAiTool } from "@/lib/gemini";
import { field, businessDescriptionPrompt } from "@/lib/aiPrompts";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!field(body, "business")) return NextResponse.json({ error: "Please enter your business name or type." }, { status: 400 });
    const out = await runAiTool(businessDescriptionPrompt(body));
    if (!out.ok) {
      const status = out.reason === "AUTH" ? 401 : 402;
      return NextResponse.json({ error: out.reason }, { status });
    }
    return NextResponse.json({ result: out.result, creditsLeft: out.creditsLeft });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
