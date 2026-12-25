"use server";
import { sendPush } from "@/lib/push";
import { randomBytes, randomInt } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { consumeToken, requireUser, sha } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mail";
import { accepts, deviceHash, gate, ipHash, rememberChat } from "@/lib/visitor";
import { call, callsEnabled } from "@/lib/voice";
import { bridgeTwiml, seal } from "@/lib/bridge";

export type CallState = { msg?: "badPhone" | "limited" | "failed" | "calling" | "codeSent" | "saved" | "badCode"; call?: string };
// Portuguese mobiles only: limits toll fraud. Widen when expanding.
const mobile = (v: FormDataEntryValue | null) => {
  const n = String(v ?? "").replace(/[\s-]/g, "").replace(/^(\+351|00351)/, "");
  return /^9[1236]\d{7}$/.test(n) ? `+351${n}` : null;
};
const ok = async (key: string, max: number, s = 3600) => allow(key, max, s);

export async function contactByPhone(token: string, _: CallState, f: FormData): Promise<CallState> {
  const phone = mobile(f.get("phone"));
  if (!phone || f.get("consent") !== "on") return { msg: "badPhone" };
  const v = await db.vehicle.findUnique({ where: { qrToken: token }, include: { user: true } });
  if (!v?.qrActive || !accepts(v).calls) return { msg: "failed" };
  const stop = await gate(v.id);
  if (stop.blocked) return { msg: "failed" };
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  if (!(await ok(`call:ip:${ip}`, 3)) || !(await ok(`call:num:${sha(phone)}`, 3)) || !(await ok(`call:to:${v.id}`, 5))) return { msg: "limited" };
  if (callsEnabled() && v.user.phone) {
    if (!(await ok("call:all", 50, 86400))) return { msg: "limited" };
    let sid: string | undefined;
    try {
      sid = await call(v.user.phone, bridgeTwiml(phone));
    } catch (e) { console.error(e); return { msg: "failed" }; }
    return { msg: "calling", call: sid && seal(sid, 10) };
  }
  if (stop.wait) return { msg: "limited" };
  const secret = randomBytes(32).toString("base64url");
  const reason = Math.min(5, Math.max(0, Math.trunc(Number(f.get("topic"))) || 0));
  const c = await db.conversation.create({ data: { vehicleId: v.id, visitorHash: sha(secret), reason, deviceHash: await deviceHash(), ipHash: await ipHash(v.id),
    messages: { create: { fromOwner: false, body: `Pedido de chamada / Callback request: ${phone}` } } } });
  await rememberChat(v.id, secret);
  await sendPush(v.userId, v.nickname, "Pedido de chamada / Callback request", `/messages/${c.id}`);
  try { await sendMail(v.user.email, "Pedido de chamada / Callback request", `${process.env.APP_URL}/messages`); }
  catch (e) { console.error(e); }
  redirect(`/c/${secret}`);
}
export async function savePhone(_: CallState, f: FormData): Promise<CallState> {
  const user = await requireUser();
  const phone = mobile(f.get("phone"));
  if (!phone) return { msg: "badPhone" };
  if (!(await ok(`phone:${user.id}`, 5)) || !(await ok(`phone:num:${sha(phone)}`, 3))) return { msg: "limited" };
  // A daily ceiling for the whole site, because every code is a paid call. Kept apart from real contact calls.
  if (!(await ok("verify:all", 30, 86400))) return { msg: "limited" };
  const code = String(randomInt(100000, 1000000));
  await db.token.deleteMany({ where: { userId: user.id, type: "phone" } });
  await db.token.create({ data: { id: sha(`${user.id}:${phone}:${code}`), userId: user.id, type: "phone", expiresAt: new Date(Date.now() + 6e5) } });
  const spoken = code.split("").join(", ");
  try { await call(phone, `<Say language="pt-PT">O seu código é ${spoken}. Repito: ${spoken}.</Say>`); }
  catch (e) { console.error(e); return { msg: "failed" }; }
  return { msg: "codeSent" };
}
export async function confirmPhone(_: CallState, f: FormData): Promise<CallState> {
  const user = await requireUser();
  const phone = mobile(f.get("phone"));
  if (!(await ok(`code:${user.id}`, 5, 900))) return { msg: "limited" };
  if (!phone || !(await consumeToken(`${user.id}:${phone}:${f.get("code")}`, "phone"))) return { msg: "badCode" };
  await db.user.update({ where: { id: user.id }, data: { phone } });
  revalidatePath("/account");
  return { msg: "saved" };
}
export async function removePhone() {
  const user = await requireUser();
  await db.user.update({ where: { id: user.id }, data: { phone: null } });
  revalidatePath("/account");
}