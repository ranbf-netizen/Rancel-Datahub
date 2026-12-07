-- Speeds up the admin Orders page, My Orders and the dashboard stats.
-- IF NOT EXISTS so it is safe to run more than once.
CREATE INDEX IF NOT EXISTS "DataOrder_paymentStatus_createdAt_idx" ON "DataOrder"("paymentStatus", "createdAt");
CREATE INDEX IF NOT EXISTS "DataOrder_userId_createdAt_idx" ON "DataOrder"("userId", "createdAt");
CREATE INDEX IF NOT EXISTS "DataOrder_fulfillmentStatus_idx" ON "DataOrder"("fulfillmentStatus");
CREATE INDEX IF NOT EXISTS "PinOrder_userId_createdAt_idx" ON "PinOrder"("userId", "createdAt");
