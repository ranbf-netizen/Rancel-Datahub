-- Cledanet's own status word for a data order still in progress (e.g. WIP).
ALTER TABLE "DataOrder" ADD COLUMN IF NOT EXISTS "supplierStatus" TEXT;
