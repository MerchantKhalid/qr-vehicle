"use server";
import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { requireUser, sha } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mail";

const clean = (f: FormData) => String(f.get("body") ?? "").trim().slice(0, 500);
async function limited(target: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  return !(await allow(`msg:ip:${ip}`, 8, 900)) || !(await allow(`msg:to:${target}`, 10, 3600));
}
async function notify(email: string, key: string) {
  if (!(await allow(`notify:${key}`, 1, 600))) return;
  // The message is already saved, so an email failure must not lose it.
  try { await sendMail(email, "Nova mensagem / New message", `${process.env.APP_URL}/messages`); }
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
  if (await limited(v.id)) return { error: "limited" };
  const secret = randomBytes(32).toString("base64url");
  const c = await db.conversation.create({
    data: { vehicleId: v.id, visitorHash: sha(secret), reason, messages: { create: { fromOwner: false, body } } },
  });
  await notify(v.user.email, c.id);
  redirect(`/c/${secret}`);
}
export type ReplyState = { sent?: boolean };
export async function visitorReply(secret: string, _: ReplyState, f: FormData): Promise<ReplyState> {
  const body = clean(f);
  const c = await db.conversation.findUnique({ where: { visitorHash: sha(secret) }, include: { vehicle: { include: { user: true } } } });
  if (!body || !c || c.blocked || !c.vehicle.qrActive || (await limited(c.vehicleId))) return { sent: false };
  await db.conversation.update({ where: { id: c.id }, data: { unread: true, messages: { create: { fromOwner: false, body } } } });
  await notify(c.vehicle.user.email, c.id);
  revalidatePath(`/c/${secret}`);
  return { sent: true };
}
export async function ownerReply(id: string, _: ReplyState, f: FormData): Promise<ReplyState> {
  const user = await requireUser();
  const body = clean(f);
  const c = await db.conversation.findFirst({ where: { id, vehicle: { userId: user.id } } });
  if (!body || !c || c.blocked) return { sent: false };
  await db.conversation.update({ where: { id }, data: { unread: false, messages: { create: { fromOwner: true, body } } } });
  revalidatePath(`/messages/${id}`);
  return { sent: true };
}
export async function block(id: string) {
  const user = await requireUser();
  await db.conversation.updateMany({ where: { id, vehicle: { userId: user.id } }, data: { blocked: true } });
  revalidatePath(`/messages/${id}`);
}
