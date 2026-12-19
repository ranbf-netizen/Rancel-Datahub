import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getAvailableSmsPoolPrice } from "@/lib/smspool";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "AUTH" }, { status: 401 });

  const countryId = req.nextUrl.searchParams.get("country");
  const serviceId = req.nextUrl.searchParams.get("service");
  if (!countryId || !serviceId) return NextResponse.json({ error: "country and service are required." }, { status: 400 });

  // Reuses the same USD->GHS + markup settings your SMM boosting already uses -
  // it's the same conversion problem, no need for a second settings table.
  // Own settings row, separate from boosting's - see SmsPoolSettings.
  const settings = await prisma.smsPoolSettings.upsert({ where: { id: "default" }, update: {}, create: { id: "default" } });

  try {
    const usd = await getAvailableSmsPoolPrice(countryId, serviceId);
    const amount = Math.round(usd * settings.usdToGhs * (1 + settings.markupPct / 100) * 100) / 100;
    return NextResponse.json({ amount });
  } catch (err: any) {
    if (err.message === "NOT_AVAILABLE") {
      return NextResponse.json({ error: "NOT_AVAILABLE", message: "This service is not available for this country right now. Please choose another country." }, { status: 409 });
    }
    return NextResponse.json({ error: err.message || "Could not price this number right now." }, { status: 502 });
  }
}
