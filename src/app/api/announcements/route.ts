import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

// Public: active announcements only, newest first.
export async function GET() {
  const announcements = await prisma.announcement.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, body: true, createdAt: true },
    // Loaded on every page via the banner: cache it so it doesn't hit the DB each time.
    cacheStrategy: { ttl: 60, swr: 120 },
  });
  return NextResponse.json(announcements);
}
