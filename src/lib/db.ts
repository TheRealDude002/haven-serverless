import { PrismaClient } from "@prisma/client";

// Reuse one client per serverless instance (and across HMR in dev).
// DATABASE_URL should be a *pooled* Postgres URL (Neon / Vercel Postgres)
// so many concurrent function instances don't exhaust connections.
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: ["error", "warn"],
  });

globalForPrisma.prisma = db;
