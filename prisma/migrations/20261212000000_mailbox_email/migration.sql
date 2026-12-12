-- Admin Inbox: keeps every email the Cloudflare worker delivers, for any
-- address on the domain. IF NOT EXISTS so it is safe to run more than once.
CREATE TABLE IF NOT EXISTS "MailboxEmail" (
    "id" TEXT NOT NULL,
    "toAddress" TEXT NOT NULL,
    "fromAddress" TEXT NOT NULL,
    "subject" TEXT,
    "body" TEXT NOT NULL,
    "matched" BOOLEAN NOT NULL DEFAULT false,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MailboxEmail_pkey" PRIMARY KEY ("id")
);
CREATE INDEX IF NOT EXISTS "MailboxEmail_receivedAt_idx" ON "MailboxEmail"("receivedAt");
CREATE INDEX IF NOT EXISTS "MailboxEmail_toAddress_receivedAt_idx" ON "MailboxEmail"("toAddress", "receivedAt");
