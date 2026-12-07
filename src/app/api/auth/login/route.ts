import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { verifyPassword, signSession, setSessionCookie } from "@/lib/auth";
import { clientIp, retryAfter, hit, clear } from "@/lib/rateLimit";

// Failed sign-ins allowed per window before we ask the person to wait.
const WINDOW_SECONDS = 15 * 60;
const MAX_FAILS_PER_ACCOUNT = 8;
const MAX_FAILS_PER_IP = 25;

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const { emailOrPhone, password } = body as { emailOrPhone?: string; password?: string };

  if (!emailOrPhone || !password) {
    return NextResponse.json({ error: "Email/phone and password are required." }, { status: 400 });
  }

  // If the visitor's address can't be read (no proxy headers), skip the
  // per-address limit so one person can't lock everyone else out.
  const ip = clientIp(req);
  const ipKey = ip === "unknown" ? null : `login-ip:${ip}`;
  const accountKey = `login-acct:${String(emailOrPhone).trim().toLowerCase()}`;
  const wait = Math.max(ipKey ? retryAfter(ipKey, MAX_FAILS_PER_IP) : 0, retryAfter(accountKey, MAX_FAILS_PER_ACCOUNT));
  if (wait > 0) {
    const minutes = Math.ceil(wait / 60);
    return NextResponse.json(
      { error: `Too many sign-in attempts. Please wait ${minutes} minute${minutes === 1 ? "" : "s"} and try again.` },
      { status: 429, headers: { "Retry-After": String(wait) } }
    );
  }

  const user = await prisma.user.findFirst({
    where: { OR: [{ email: emailOrPhone }, { phone: emailOrPhone }] },
  });

  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    if (ipKey) hit(ipKey, WINDOW_SECONDS);
    hit(accountKey, WINDOW_SECONDS);
    return NextResponse.json({ error: "Invalid credentials." }, { status: 401 });
  }

  clear(accountKey);
  const token = signSession({ userId: user.id, role: user.role });
  setSessionCookie(token);

  return NextResponse.json({ id: user.id, name: user.name, role: user.role });
}
