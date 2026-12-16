import type { MetadataRoute } from "next";
import { prisma } from "@/lib/db";
import { cached } from "@/lib/memoryCache";

export const dynamic = "force-dynamic";

const SITE = (process.env.NEXT_PUBLIC_APP_URL || "https://www.ranceldatahub.shop").replace(/\/+$/, "");

const PAGES: { path: string; priority: number }[] = [
  { path: "/", priority: 1 },
  { path: "/data", priority: 0.9 },
  { path: "/shop", priority: 0.9 },
  { path: "/results", priority: 0.8 },
  { path: "/afa", priority: 0.7 },
  { path: "/agents", priority: 0.7 },
  { path: "/tools", priority: 0.7 },
  { path: "/tools/cv", priority: 0.6 },
  { path: "/tools/advert", priority: 0.6 },
  { path: "/tools/caption", priority: 0.6 },
  { path: "/tools/business-name", priority: 0.6 },
  { path: "/tools/business-description", priority: 0.6 },
  { path: "/tools/product-description", priority: 0.6 },
  { path: "/tools/proposal", priority: 0.6 },
  { path: "/shop/boosting", priority: 0.6 },
  { path: "/track", priority: 0.5 },
  { path: "/updates", priority: 0.5 },
  { path: "/faq", priority: 0.5 },
  { path: "/about", priority: 0.4 },
  { path: "/contact", priority: 0.4 },
  { path: "/api-docs", priority: 0.3 },
  { path: "/privacy", priority: 0.2 },
  { path: "/terms", priority: 0.2 },
  { path: "/refunds", priority: 0.2 },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = PAGES.map((p) => ({
    url: `${SITE}${p.path}`,
    lastModified: now,
    priority: p.priority,
  }));

  // Shop products, so Google can find each one. If the database is busy,
  // still return the main pages.
  try {
    const products = await cached("sitemap-products", 600, () =>
      prisma.digitalProduct.findMany({
        where: { active: true },
        select: { id: true, createdAt: true },
        orderBy: { createdAt: "desc" },
        take: 500,
      })
    );
    for (const p of products) {
      entries.push({ url: `${SITE}/shop/${p.id}`, lastModified: p.createdAt, priority: 0.6 });
    }
  } catch {
    // ignore
  }
  return entries;
}
