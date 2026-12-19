import { NextResponse } from "next/server";
import { runAiTool } from "@/lib/gemini";
import { field, cvPrompt } from "@/lib/aiPrompts";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    if (!field(body, "name")) return NextResponse.json({ error: "Please enter your full name." }, { status: 400 });
    if (!field(body, "contact")) return NextResponse.json({ error: "Please enter your contact details." }, { status: 400 });
    const out = await runAiTool(cvPrompt(body));
    if (!out.ok) {
      const status = out.reason === "AUTH" ? 401 : 402;
      return NextResponse.json({ error: out.reason }, { status });
    }
    return NextResponse.json({ result: out.result, creditsLeft: out.creditsLeft });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
