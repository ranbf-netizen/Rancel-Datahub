import { NextRequest, NextResponse } from "next/server";
import { rejectUnlessCron } from "@/lib/cronAuth";
import { runDailySavings } from "@/lib/savings";

export const dynamic = "force-dynamic";

// Daily savings transfer (VPS crontab, hourly 8 AM to 6 PM Ghana time),
// protected by CRON_SECRET. Sends at most once a day; see lib/savings.ts.
export async function GET(req: NextRequest) {
  const denied = rejectUnlessCron(req);
  if (denied) return denied;
  try {
    return NextResponse.json(await runDailySavings());
  } catch (err) {
    const message = err instanceof Error ? err.message : "Savings run failed.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
