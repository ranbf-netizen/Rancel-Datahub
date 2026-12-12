import { prisma } from "@/lib/db";

const KEEP_DAYS = 30;

/**
 * Store a copy of an inbound email for Admin -> Inbox. Never throws: if the
 * MailboxEmail table hasn't been created yet (SQL not run), code delivery
 * still works exactly as before.
 */
export async function saveToMailbox(params: {
  toAddress: string;
  fromAddress: string;
  subject?: string | null;
  body: string;
  matched: boolean;
}): Promise<void> {
  try {
    await prisma.mailboxEmail.create({
      data: {
        toAddress: params.toAddress.toLowerCase().trim(),
        fromAddress: params.fromAddress,
        subject: params.subject || null,
        body: params.body.slice(0, 50000),
        matched: params.matched,
      },
    });
    // Housekeeping: drop copies older than KEEP_DAYS.
    await prisma.mailboxEmail.deleteMany({
      where: { receivedAt: { lt: new Date(Date.now() - KEEP_DAYS * 86_400_000) } },
    });
  } catch (err) {
    console.warn("inbound-email: could not save inbox copy:", err instanceof Error ? err.message : err);
  }
}
