import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getSmmBalance, getSmmServices } from "@/lib/smm";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "AUTH" }, { status: 401 });

  const settings = await prisma.smmSettings.upsert({ where: { id: "default" }, update: {}, create: { id: "default" } });
  const markup = 1 + settings.markupPct / 100;

  let services: any[] = [];
  let balance: number | null = null;
  try {
    [services, balance] = await Promise.all([
      getSmmServices(),
      getSmmBalance().then((b) => b.balance).catch(() => null),
    ]);
  } catch {
    return NextResponse.json({ error: "Boosting services could not be loaded right now. Please try again later." }, { status: 502 });
  }

  // GainRealGrowth is GHS-native: `rate` is already GH₵ per 1000, so only the
  // markup applies. This used to multiply by usdToGhs as well, so the price
  // shown here did not match what /api/boosting/order actually charged.
  const mapped = services.map((s: any) => {
    const ghsPer1000 = Math.round((Number(s.rate) || 0) * markup * 100) / 100;
    return {
      service: Number(s.service),
      name: String(s.name),
      category: String(s.category || "Other"),
      min: Number(s.min) || 1,
      max: Number(s.max) || 100000,
      ghsPer1000,
      refill: !!s.refill,
    };
  });

  // When our panel balance is empty (or can't be read) buyers can't order.
  // The order route re-checks against the exact cost before taking payment.
  const available = balance !== null && balance > 0;
  return NextResponse.json({
    services: mapped,
    available,
    ...(available ? {} : { unavailableMessage: "Boosting is not available right now. Please try again later." }),
  });
}
