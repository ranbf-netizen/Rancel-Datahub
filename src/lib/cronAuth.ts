import { NextRequest, NextResponse } from "next/server";

/**
 * Guards the scheduled-job routes. Returns a response to send back when the
 * caller is not allowed, or null when the job may run.
 * The route refuses to run at all if CRON_SECRET is not set on the server,
 * so a missing setting can never leave it open to the public.
 */
export function rejectUnlessCron(req: NextRequest): NextResponse | null {
  const secret = (process.env.CRON_SECRET || "").trim();
  if (!secret) {
    return NextResponse.json({ error: "CRON_SECRET is not set on the server." }, { status: 503 });
  }
  const auth = (req.headers.get("authorization") || "").trim();
  if (auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return null;
}
