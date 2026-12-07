import { prisma } from "@/lib/db";

// Reseller pricing for digital products.
//
// The admin gives a product a "reseller price" (what the agent pays for the
// base product). Each agent picks their own selling price, which can never be
// below that reseller price. The agent keeps the difference as profit.
//
// For products with options/packages, the agent earns the SAME profit on every
// option: the customer pays the option's normal price plus the agent's markup
// over the shop price (agentPrice - product.price, which may be negative if the
// agent sells cheaper than the shop).

const round2 = (n: number) => Math.round(n * 100) / 100;

export type ResellerProduct = {
  id: string;
  price: number;
  resellerEnabled: boolean;
  resellerPrice: number | null;
  active: boolean;
};

export function isResellable(p: ResellerProduct) {
  return p.active && p.resellerEnabled && p.resellerPrice !== null && p.resellerPrice > 0;
}

/** The agent's selling price for the base product (defaults to the shop price). */
export function agentBasePrice(p: ResellerProduct, agentPrice: number | null | undefined) {
  const floor = p.resellerPrice ?? p.price;
  const chosen = agentPrice ?? p.price;
  return round2(Math.max(chosen, floor));
}

export type StorePricing = {
  agentId: string;
  storeName: string;
  /** Added to the shop price (and every option price) for this store. */
  markup: number;
  /** What the agent earns per sale. */
  profit: number;
};

/**
 * Pricing for a product sold through an agent's store link, or null if the
 * store does not exist / is not approved / the product is not resellable.
 */
export async function getStorePricing(product: ResellerProduct, slug: string | null | undefined): Promise<StorePricing | null> {
  if (!slug || !isResellable(product)) return null;
  const agent = await prisma.agentProfile.findUnique({
    where: { storeSlug: slug },
    select: { id: true, status: true, user: { select: { name: true } } },
  });
  if (!agent || agent.status !== "APPROVED") return null;
  const row = await prisma.agentProductPrice.findUnique({
    where: { agentId_productId: { agentId: agent.id, productId: product.id } },
  });
  const base = agentBasePrice(product, row?.price);
  return {
    agentId: agent.id,
    storeName: agent.user.name,
    markup: round2(base - product.price),
    profit: round2(base - (product.resellerPrice as number)),
  };
}

/** Apply a store markup to a product's optionsJson (keeps names, shifts prices). */
export function markupOptionsJson(optionsJson: string | null, markup: number): string | null {
  if (!optionsJson || !markup) return optionsJson;
  try {
    const opts = JSON.parse(optionsJson) as { name: string; price: number }[];
    return JSON.stringify(opts.map((o) => ({ ...o, price: round2(Number(o.price) + markup) })));
  } catch {
    return optionsJson;
  }
}

export { round2 };
