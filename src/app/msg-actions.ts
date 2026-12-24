"use server";
import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser, sha } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mail";
import { sendPush } from "@/lib/push";
import { call, callsEnabled } from "@/lib/voice";
import { accepts, deviceHash, gate, ipHash, rememberChat } from "@/lib/visitor";
import { tidyChats } from "@/lib/tidy";

const clean = (f: FormData) => String(f.get("body") ?? "").trim().slice(0, 500);
async function limited(target: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  return !(await allow(`msg:ip:${ip}`, 8, 900)) || !(await allow(`msg:to:${target}`, 10, 3600));
}
type Target = { userId: string; nickname: string; user: { email: string } };
/** Rings the owner's phone, which works with the app closed. Limited, because each call costs money. */
async function ringOwner(userId: string, vehicleId: string, phone: string | null) {
  if (!callsEnabled() || !phone) return;
  if (!(await allow(`ring:to:${vehicleId}`, 1, 600)) || !(await allow(`ring:owner:${userId}`, 6, 86400)) || !(await allow("call:all", 50, 86400))) return;
  const say = '<Say language="pt-PT">Alerta do seu veículo. Alguém leu o código QR e precisa de si. Abra a aplicação.</Say>';
  // The message is already saved, so a failed call must not lose it.
  try { await call(phone, `${say}<Pause length="1"/>${say}`); }
  catch (e) { console.error(e); }
}
async function notify(v: Target, conversationId: string, body: string) {
  // Phone alert for every message. The rate limits above stop spam.
  await sendPush(v.userId, v.nickname, body, `/messages/${conversationId}`);
  // Email at most once every 10 minutes per conversation.
  if (!(await allow(`notify:${conversationId}`, 1, 600))) return;
  // The message is already saved, so an email failure must not lose it.
  try { await sendMail(v.user.email, "Nova mensagem / New message", `${process.env.APP_URL}/messages`); }
  catch (e) { console.error(e); }
}
export type SendState = { error?: string };
export async function start(token: string, _: SendState, f: FormData): Promise<SendState> {
  if (f.get("website")) return { error: "failed" }; // honeypot
  const reason = Number(f.get("reason") ?? -1);
  const body = clean(f);
  if (!Number.isInteger(reason) || reason < 0 || reason > 5 || (reason === 5 && !body)) return { error: "needText" };
  const v = await db.vehicle.findUnique({ where: { qrToken: token }, include: { user: true } });
  if (!v?.qrActive) return { error: "failed" };
  await tidyChats();
  const stop = await gate(v.id);
  if (stop.blocked || !accepts(v).messages) return { error: "unavailable" };
  if (stop.wait) return { error: "wait" };
  if (await limited(v.id)) return { error: "limited" };
  const secret = randomBytes(32).toString("base64url");
  const c = await db.conversation.create({
    data: { vehicleId: v.id, visitorHash: sha(secret), reason, deviceHash: await deviceHash(), ipHash: await ipHash(v.id), messages: { create: { fromOwner: false, body } } },
  });
  await rememberChat(v.id, secret);
  await notify(v, c.id, body);
  await ringOwner(v.userId, v.id, v.user.phone);
  redirect(`/c/${secret}`);
}
export type ReplyState = { sent?: boolean };
export async function visitorReply(secret: string, _: ReplyState, f: FormData): Promise<ReplyState> {
  const body = clean(f);
  await tidyChats();
  const c = await db.conversation.findUnique({ where: { visitorHash: sha(secret) }, include: { vehicle: { include: { user: true } } } });
  if (!body || !c || c.blocked || c.closedAt || !c.vehicle.qrActive || !accepts(c.vehicle).messages || (await limited(c.vehicleId))) return { sent: false };
  await db.conversation.update({ where: { id: c.id }, data: { unread: true, messages: { create: { fromOwner: false, body } } } });
  await notify(c.vehicle, c.id, body);
  revalidatePath(`/c/${secret}`);
  return { sent: true };
}
export async function ownerReply(id: string, _: ReplyState, f: FormData): Promise<ReplyState> {
  const user = await requireUser();
  const body = clean(f);
  await tidyChats();
  const c = await db.conversation.findFirst({ where: { id, vehicle: { userId: user.id } } });
  if (!body || !c || c.blocked || c.closedAt) return { sent: false };
  await db.conversation.update({ where: { id }, data: { unread: false, messages: { create: { fromOwner: true, body } } } });
  revalidatePath(`/messages/${id}`);
  return { sent: true };
}
export async function block(id: string) {
  const user = await requireUser();
  const c = await db.conversation.findFirst({ where: { id, vehicle: { userId: user.id } } });
  if (!c) return;
  const { vehicleId, deviceHash: device, ipHash: ip } = c;
  if (device) {
    const data = { ipHash: ip, ipUntil: new Date(Date.now() + 864e5) };
    await db.block.upsert({ where: { vehicleId_deviceHash: { vehicleId, deviceHash: device } }, create: { vehicleId, deviceHash: device, ...data }, update: data });
  }
  await db.conversation.updateMany({
    where: { vehicleId, OR: [{ id }, ...(device ? [{ deviceHash: device }] : [])] },
    data: { blocked: true, closedAt: new Date(), unread: false },
  });
  revalidatePath(`/messages/${id}`);
}
/** Ends a chat without blocking the visitor, or opens it again. */
export async function setSolved(id: string, solved: boolean) {
  const user = await requireUser();
  await db.conversation.updateMany({
    where: { id, blocked: false, vehicle: { userId: user.id } },
    data: { closedAt: solved ? new Date() : null, unread: false },
  });
  revalidatePath(`/messages/${id}`);
}
