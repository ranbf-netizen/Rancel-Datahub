import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

// Public: active bundles only, no cost price exposed.
export async function GET() {
  const bundles = await prisma.dataBundle.findMany({
    where: { active: true },
    orderBy: [{ network: "asc" }, { dataSizeGb: "asc" }],
    select: {
      id: true,
      network: true,
      label: true,
      dataSizeGb: true,
      sellingPrice: true,
      validityDays: true,
    },
    // Served from Prisma Accelerate's cache for up to 60s (then refreshed in the
    // background) so the home page and /data don't wait on the database.
    cacheStrategy: { ttl: 60, swr: 120 },
  });
  return NextResponse.json(bundles);
}
