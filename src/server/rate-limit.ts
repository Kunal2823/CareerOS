import "server-only";
import { createHash } from "node:crypto";
import { getDb } from "./db";

export class RateLimitError extends Error {
  constructor(public retryAfterSeconds: number) {
    super("Too many requests");
  }
}

export const LIMITS = {
  signIn: { max: 8, windowSeconds: 300 },
  register: { max: 5, windowSeconds: 3600 },
  mutation: { max: 120, windowSeconds: 60 },
} as const;

/**
 * Postgres fixed window, one atomic upsert per call, shared by every serverless
 * instance. Keys are hashed, so no email or id is stored and no user text reaches SQL.
 */
export async function hit(bucket: keyof typeof LIMITS, subject: string): Promise<void> {
  const { max, windowSeconds } = LIMITS[bucket];
  const key = createHash("sha256").update(`${bucket}:${subject.toLowerCase()}`).digest("hex");
  const db = await getDb();
  const rows = await db.$queryRaw<{ count: number; windowStart: Date }[]>`
    INSERT INTO "RateLimit" ("key", "windowStart", "count")
    VALUES (${key}, now(), 1)
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."windowStart" < now() - make_interval(secs => ${windowSeconds}) THEN 1 ELSE "RateLimit"."count" + 1 END,
      "windowStart" = CASE WHEN "RateLimit"."windowStart" < now() - make_interval(secs => ${windowSeconds}) THEN now() ELSE "RateLimit"."windowStart" END
    RETURNING "count", "windowStart"`;
  const row = rows[0];
  if (row && row.count > max) {
    const retry = Math.max(1, Math.ceil(windowSeconds - (Date.now() - row.windowStart.getTime()) / 1000));
    throw new RateLimitError(retry);
  }
}
