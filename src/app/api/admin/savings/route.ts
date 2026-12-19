import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { normalizeGhanaPhone, SAVINGS_NETWORKS, savingsSummary } from "@/lib/savings";

export const dynamic = "force-dynamic";
function admin() { const s = getSession(); return s && s.role === "ADMIN" ? s : null; }

export async function GET() {
  if (!admin()) return NextResponse.json({ error: "Admin only." }, { status: 403 });
  return NextResponse.json(await savingsSummary());
}

export async function PATCH(req: NextRequest) {
  if (!admin()) return NextResponse.json({ error: "Admin only." }, { status: 403 });
  const body = await req.json().catch(() => ({}));
  const data: { enabled?: boolean; amount?: number; phone?: string; network?: string } = {};

  if (body.enabled !== undefined) data.enabled = Boolean(body.enabled);
  if (body.amount !== undefined) {
    const amount = Math.round(Number(body.amount) * 100) / 100;
    if (!Number.isFinite(amount) || amount < 1 || amount > 10000) {
      return NextResponse.json({ error: "Amount must be between GH₵ 1 and GH₵ 10,000." }, { status: 400 });
    }
    data.amount = amount;
  }
  if (body.phone !== undefined) {
    const phone = normalizeGhanaPhone(body.phone);
    if (!phone) return NextResponse.json({ error: "Enter a valid Ghana mobile number." }, { status: 400 });
    data.phone = phone;
  }
  if (body.network !== undefined) {
    if (!SAVINGS_NETWORKS.includes(body.network)) {
      return NextResponse.json({ error: "Choose MTN, Telecel or AirtelTigo." }, { status: 400 });
    }
    data.network = body.network;
  }

  await prisma.savingsSettings.upsert({ where: { id: "default" }, update: data, create: { id: "default", ...data } });
  return NextResponse.json(await savingsSummary());
}
