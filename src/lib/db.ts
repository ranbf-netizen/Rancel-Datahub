import { PrismaClient } from "@prisma/client";
import { withAccelerate } from "@prisma/extension-accelerate";

// Production (Namecheap VPS) connects straight to Postgres. Prisma Accelerate
// is only switched on when DATABASE_URL is an Accelerate URL, so the same code
// works with either kind of connection string.
const url = process.env.DATABASE_URL || "";
const useAccelerate = url.startsWith("prisma://") || url.startsWith("prisma+postgres://");

function createPrismaClient(): PrismaClient {
  const client = new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });
  return useAccelerate ? (client.$extends(withAccelerate()) as unknown as PrismaClient) : client;
}

const globalForPrisma = global as unknown as { prisma?: PrismaClient };

// One client per Node process (the VPS runs a single long-lived process).
export const prisma = globalForPrisma.prisma ?? createPrismaClient();
globalForPrisma.prisma = prisma;
