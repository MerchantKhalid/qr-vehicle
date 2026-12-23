import { db } from "./db";
export async function allow(key: string, max: number, seconds: number) {
  const now = new Date();
  const next = new Date(now.getTime() + seconds * 1000);
  const [row] = await db.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key","count","resetAt") VALUES (${key},1,${next})
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."resetAt" < ${now} THEN 1 ELSE "RateLimit"."count" + 1 END,
      "resetAt" = CASE WHEN "RateLimit"."resetAt" < ${now} THEN ${next} ELSE "RateLimit"."resetAt" END
    RETURNING "count"`;
  return row.count <= max;
}
