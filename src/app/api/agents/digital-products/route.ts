import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { agentBasePrice, round2 } from "@/lib/resellerPricing";

export const dynamic = "force-dynamic";

async function approvedAgent() {
  const session = getSession();
  if (!session) return { error: NextResponse.json({ error: "Please log in first." }, { status: 401 }) };
  const profile = await prisma.agentProfile.findUnique({ where: { userId: session.userId } });
  if (!profile || profile.status !== "APPROVED") {
    return { error: NextResponse.json({ error: "Approved agent account required." }, { status: 403 }) };
  }
  return { profile };
}

// GET: digital products resellers may sell, with this agent's price and profit.
export async function GET() {
  const { profile, error } = await approvedAgent();
  if (error) return error;

  const [products, myPrices] = await Promise.all([
    prisma.digitalProduct.findMany({
      where: { active: true, resellerEnabled: true, resellerPrice: { gt: 0 } },
      orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
      select: {
        id: true, title: true, price: true, resellerPrice: true, resellerEnabled: true, active: true,
        coverUrl: true, category: true, optionsJson: true, stock: true,
      },
    }),
    prisma.agentProductPrice.findMany({ where: { agentId: profile!.id } }),
  ]);
  const priceMap = new Map(myPrices.map((p: { productId: string; price: number }) => [p.productId, p.price]));

  return NextResponse.json({
    storeSlug: profile!.storeSlug,
    products: products.map((p: (typeof products)[number]) => {
      const myPrice = agentBasePrice(p, priceMap.get(p.id));
      return {
        id: p.id,
        title: p.title,
        coverUrl: p.coverUrl,
        category: p.category,
        shopPrice: p.price,
        resellerPrice: p.resellerPrice,
        myPrice,
        profit: round2(myPrice - (p.resellerPrice as number)),
        hasOptions: !!p.optionsJson,
        outOfStock: p.stock !== null && p.stock <= 0,
      };
    }),
  });
}

// PUT { productId, price }: set this agent's selling price for one product.
export async function PUT(req: NextRequest) {
  const { profile, error } = await approvedAgent();
  if (error) return error;

  const { productId, price } = await req.json();
  const product = await prisma.digitalProduct.findUnique({ where: { id: String(productId || "") } });
  if (!product || !product.active || !product.resellerEnabled || !product.resellerPrice) {
    return NextResponse.json({ error: "That product is not available to resellers." }, { status: 404 });
  }
  const n = round2(Number(price));
  if (!Number.isFinite(n) || n < product.resellerPrice) {
    return NextResponse.json(
      { error: `Your price can't be below your cost of GH₵ ${product.resellerPrice.toFixed(2)}.` },
      { status: 400 }
    );
  }
  // Guard against typos (e.g. 300 instead of 30).
  if (n > product.price * 3) {
    return NextResponse.json(
      { error: `That's more than 3 times the shop price (GH₵ ${product.price.toFixed(2)}). Check the amount.` },
      { status: 400 }
    );
  }

  const saved = await prisma.agentProductPrice.upsert({
    where: { agentId_productId: { agentId: profile!.id, productId: product.id } },
    create: { agentId: profile!.id, productId: product.id, price: n },
    update: { price: n },
  });
  return NextResponse.json({ ok: true, price: saved.price, profit: round2(saved.price - product.resellerPrice) });
}
