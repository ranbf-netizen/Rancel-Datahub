-- Daily savings transfers. IF NOT EXISTS so it is safe to run more than once.
CREATE TABLE IF NOT EXISTS "SavingsSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "enabled" BOOLEAN NOT NULL DEFAULT true,
    "amount" DOUBLE PRECISION NOT NULL DEFAULT 50,
    "phone" TEXT NOT NULL DEFAULT '0592675217',
    "network" TEXT NOT NULL DEFAULT 'MTN',
    CONSTRAINT "SavingsSettings_pkey" PRIMARY KEY ("id")
);

CREATE TABLE IF NOT EXISTS "SavingsTransfer" (
    "id" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "phone" TEXT NOT NULL,
    "network" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "note" TEXT,
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "paystackReference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "SavingsTransfer_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "SavingsTransfer_day_key" ON "SavingsTransfer"("day");
CREATE UNIQUE INDEX IF NOT EXISTS "SavingsTransfer_paystackReference_key" ON "SavingsTransfer"("paystackReference");
CREATE INDEX IF NOT EXISTS "SavingsTransfer_status_day_idx" ON "SavingsTransfer"("status", "day");
