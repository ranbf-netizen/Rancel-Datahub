import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { cached } from "@/lib/memoryCache";

export const dynamic = "force-dynamic";

// Public: active announcements only, newest first.
export async function GET() {
  // Loaded on every page via the banner: cached so it doesn't hit the DB each time.
  const announcements = await cached("public-announcements", 60, () => prisma.announcement.findMany({
    where: { active: true },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, body: true, createdAt: true },
  }));
  return NextResponse.json(announcements);
}
