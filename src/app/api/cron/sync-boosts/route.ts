import { NextRequest, NextResponse } from "next/server";
import { rejectUnlessCron } from "@/lib/cronAuth";
import { syncBoostStatuses } from "@/lib/boostSync";

export const dynamic = "force-dynamic";

// Syncs boost order statuses from the SMM panel on a schedule (VPS crontab),
// protected by CRON_SECRET. Returns counts only.
const MAX_PER_RUN = 40;

export async function GET(req: NextRequest) {
  const denied = rejectUnlessCron(req);
  if (denied) return denied;
  return NextResponse.json(await syncBoostStatuses(MAX_PER_RUN));
}
