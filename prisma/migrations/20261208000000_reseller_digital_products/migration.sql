-- Reseller programme for digital products. Safe to run more than once.
ALTER TABLE "DigitalProduct" ADD COLUMN IF NOT EXISTS "resellerEnabled" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "DigitalProduct" ADD COLUMN IF NOT EXISTS "resellerPrice" DOUBLE PRECISION;

ALTER TABLE "DigitalPurchase" ADD COLUMN IF NOT EXISTS "referredByAgentId" TEXT;
ALTER TABLE "DigitalPurchase" ADD COLUMN IF NOT EXISTS "agentCommission" DOUBLE PRECISION;
CREATE INDEX IF NOT EXISTS "DigitalPurchase_referredByAgentId_createdAt_idx" ON "DigitalPurchase"("referredByAgentId", "createdAt");

CREATE TABLE IF NOT EXISTS "AgentProductPrice" (
    "id" TEXT NOT NULL,
    "agentId" TEXT NOT NULL,
    "productId" TEXT NOT NULL,
    "price" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "AgentProductPrice_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX IF NOT EXISTS "AgentProductPrice_agentId_productId_key" ON "AgentProductPrice"("agentId", "productId");

DO $$ BEGIN
  ALTER TABLE "AgentProductPrice" ADD CONSTRAINT "AgentProductPrice_agentId_fkey" FOREIGN KEY ("agentId") REFERENCES "AgentProfile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
DO $$ BEGIN
  ALTER TABLE "AgentProductPrice" ADD CONSTRAINT "AgentProductPrice_productId_fkey" FOREIGN KEY ("productId") REFERENCES "DigitalProduct"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL; END $$;
