import { randomBytes } from "node:crypto";
import { cookies, headers } from "next/headers";
import { db } from "./db";
import { sha } from "./auth";
import { wentQuiet } from "./tidy";

const WAIT = 15 * 60_000;
const options = { httpOnly: true, sameSite: "lax" as const, path: "/", secure: process.env.APP_URL?.startsWith("https://") };

export function accepts(v: { allowMessages: boolean; allowCalls: boolean; pausedUntil: Date | null }) {
  const paused = Boolean(v.pausedUntil && v.pausedUntil > new Date());
  return { messages: !paused && v.allowMessages, calls: !paused && v.allowCalls };
}
export async function ipHash(vehicleId: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  return sha(`${vehicleId}:${ip}`);
}
/** Anonymous browser ID. Only server actions may create it. */
export async function deviceHash() {
  const jar = await cookies();
  let id = jar.get("visitor")?.value;
  if (!id) jar.set("visitor", (id = randomBytes(24).toString("base64url")), { ...options, maxAge: 31536000 });
  return sha(id);
}
export async function rememberChat(vehicleId: string, secret: string) {
  (await cookies()).set(`chat_${vehicleId}`, secret, { ...options, maxAge: 30 * 86400 });
}
/** What stops this browser from starting a new chat, if anything. */
export async function gate(vehicleId: string): Promise<{ blocked?: boolean; wait?: boolean; chat?: string }> {
  const jar = await cookies();
  const id = jar.get("visitor")?.value;
  const device = id ? sha(id) : "none";
  const block = await db.block.findFirst({
    where: { vehicleId, OR: [{ deviceHash: device }, { ipHash: await ipHash(vehicleId), ipUntil: { gt: new Date() } }] },
  });
  if (block) return { blocked: true };
  const last = id ? await db.conversation.findFirst({ where: { vehicleId, deviceHash: device }, orderBy: { updatedAt: "desc" } }) : null;
  if (!last) return {};
  if (!last.closedAt) {
    const secret = jar.get(`chat_${vehicleId}`)?.value;
    return { wait: true, chat: secret && sha(secret) === last.visitorHash ? secret : undefined };
  }
  return { wait: !wentQuiet(last) && Date.now() - last.closedAt.getTime() < WAIT };
}
