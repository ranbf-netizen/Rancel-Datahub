import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

function admin() {
  const s = getSession();
  return s && s.role === "ADMIN" ? s : null;
}

/** Latest emails received on the domain. ?to=netflix5@... filters by address. */
export async function GET(req: NextRequest) {
  if (!admin()) return NextResponse.json({ error: "Admin only." }, { status: 403 });

  const to = (req.nextUrl.searchParams.get("to") || "").toLowerCase().trim();
  try {
    const [emails, addresses] = await Promise.all([
      prisma.mailboxEmail.findMany({
        where: to ? { toAddress: to } : undefined,
        orderBy: { receivedAt: "desc" },
        take: 50,
      }),
      prisma.mailboxEmail.groupBy({
        by: ["toAddress"],
        _count: { _all: true },
        _max: { receivedAt: true },
        orderBy: { toAddress: "asc" },
      }),
    ]);
    return NextResponse.json({
      emails,
      addresses: addresses.map((a) => ({ address: a.toAddress, count: a._count._all, last: a._max.receivedAt })),
    });
  } catch {
    return NextResponse.json(
      { error: "The inbox table isn't set up yet. Run the mailbox SQL file on the server (see the deploy steps)." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  if (!admin()) return NextResponse.json({ error: "Admin only." }, { status: 403 });
  const { id } = await req.json().catch(() => ({}));
  if (!id) return NextResponse.json({ error: "Email ID is required." }, { status: 400 });
  await prisma.mailboxEmail.deleteMany({ where: { id: String(id) } });
  return NextResponse.json({ ok: true });
}
