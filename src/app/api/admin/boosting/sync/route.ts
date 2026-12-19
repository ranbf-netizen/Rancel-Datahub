import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { syncBoostStatuses } from "@/lib/boostSync";

export const dynamic = "force-dynamic";

// Admin on-demand status sync for boost orders (button on the admin boosting page).
export async function POST() {
  const session = getSession();
  if (!session || session.role !== "ADMIN") return NextResponse.json({ error: "Admin only." }, { status: 403 });
  const { checked, updated } = await syncBoostStatuses(100);
  return NextResponse.json({ checked, updated });
}
