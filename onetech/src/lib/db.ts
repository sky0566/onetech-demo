/**
 * [INPUT]:  None (singleton)
 * [OUTPUT]: PrismaClient instance
 * [POS]:    Global database access point for all services
 * [PROTOCOLS]:
 * 1. Use this singleton in all server-side code — never instantiate PrismaClient directly.
 * 2. In development, the client is cached on globalThis to survive HMR.
 * 3. Prisma v7 requires a driver adapter for database connections.
 */
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function createPrismaClient() {
  const adapter = new PrismaPg(process.env.DATABASE_URL!);
  return new PrismaClient({ adapter });
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
