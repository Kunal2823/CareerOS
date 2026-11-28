import "server-only";
import type { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { __prisma?: PrismaClient };

export function dbConfigured(): boolean {
  return !!process.env.DATABASE_URL?.trim();
}

/** Lazily created so builds and pages without a database never touch Prisma. */
export async function getDb(): Promise<PrismaClient> {
  if (!dbConfigured()) throw new Error("DATABASE_URL is not set");
  if (!g.__prisma) {
    const { PrismaClient } = await import("@prisma/client");
    g.__prisma = new PrismaClient({ log: ["error"] });
  }
  return g.__prisma;
}

export async function dbStatus(): Promise<"ok" | "error" | "not_configured"> {
  if (!dbConfigured()) return "not_configured";
  try {
    const db = await getDb();
    await db.$queryRaw`SELECT 1`;
    return "ok";
  } catch {
    return "error";
  }
}
