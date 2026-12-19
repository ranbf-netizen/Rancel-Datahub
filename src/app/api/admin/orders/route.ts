import { NextRequest, NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

const MAX_PAGE_SIZE = 100;

// Paid data bundle orders for the admin Orders page, one page at a time.
// Query: ?page=1&pageSize=20&status=PAID|ALL&fulfillment=PROCESSING&q=0241234567
// Only the columns the table shows are loaded, so the page stays fast no
// matter how many orders build up.
export async function GET(req: NextRequest) {
  const session = getSession();
  if (!session || session.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const sp = req.nextUrl.searchParams;
  const page = Math.max(1, parseInt(sp.get("page") || "1", 10) || 1);
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, parseInt(sp.get("pageSize") || "20", 10) || 20));
  const status = (sp.get("status") || "PAID").toUpperCase();
  const fulfillment = (sp.get("fulfillment") || "").toUpperCase();
  const q = (sp.get("q") || "").trim();

  const where: Prisma.DataOrderWhereInput = {};
  if (status !== "ALL") where.paymentStatus = status as any;
  if (fulfillment) where.fulfillmentStatus = fulfillment as any;
  if (q) {
    where.OR = [
      { beneficiaryNumber: { contains: q } },
      { paystackReference: { contains: q, mode: "insensitive" } },
      { user: { is: { name: { contains: q, mode: "insensitive" } } } },
      { user: { is: { phone: { contains: q } } } },
      { user: { is: { email: { contains: q, mode: "insensitive" } } } },
    ];
  }

  const [total, dataOrders] = await Promise.all([
    prisma.dataOrder.count({ where }),
    prisma.dataOrder.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
      select: {
        id: true,
        createdAt: true,
        beneficiaryNumber: true,
        amount: true,
        paymentStatus: true,
        fulfillmentStatus: true,
        supplierStatus: true,
        paystackReference: true,
        user: { select: { name: true, phone: true } },
        bundle: { select: { dataSizeGb: true, network: true } },
      },
    }),
  ]);

  return NextResponse.json({
    dataOrders,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
  });
}
