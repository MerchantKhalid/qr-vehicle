"use server";
import { z } from "zod";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

// Only real browser push services, so the server cannot be tricked into calling other addresses.
const hosts = /(^|\.)(fcm\.googleapis\.com|push\.apple\.com|push\.services\.mozilla\.com|notify\.windows\.com)$/;
const schema = z.object({
  endpoint: z.url().max(1000).refine((u) => u.startsWith("https://") && hosts.test(new URL(u).hostname)),
  keys: z.object({ p256dh: z.string().max(200), auth: z.string().max(100) }),
});

export async function savePush(input: unknown) {
  const user = await requireUser();
  const { endpoint, keys } = schema.parse(input);
  const data = { userId: user.id, p256dh: keys.p256dh, auth: keys.auth };
  await (db as any).pushSubscription.upsert({ where: { endpoint }, create: { endpoint, ...data }, update: data });
}

export async function deletePush(endpoint: string) {
  const user = await requireUser();
  await (db as any).pushSubscription.deleteMany({ where: { endpoint: String(endpoint), userId: user.id } });
}