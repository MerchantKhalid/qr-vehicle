"use server";
import bcrypt from "bcryptjs";
import { notFound, redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { destroySession, requireUser, sha } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";

async function admin() {
  if ((await requireUser()).role !== "ADMIN") notFound();
}
export async function suspend(id: string, on: boolean) {
  await admin();
  const u = await db.user.findUnique({ where: { id } });
  if (!u || u.role === "ADMIN") return;
  await db.user.update({ where: { id }, data: { suspendedAt: on ? new Date() : null } });
  if (on) {
    // Switching the codes off closes the public page, messages and calls.
    await db.session.deleteMany({ where: { userId: id } });
    await db.vehicle.updateMany({ where: { userId: id }, data: { qrActive: false } });
  }
  revalidatePath("/admin");
}
export async function adminQr(id: string, on: boolean) {
  await admin();
  await db.vehicle.updateMany({ where: { id, ...(on ? { user: { suspendedAt: null } } : {}) }, data: { qrActive: on, adminDisabled: !on } });
  revalidatePath("/admin");
}
export async function resolve(id: string) {
  await admin();
  await db.report.updateMany({ where: { id }, data: { resolvedAt: new Date() } });
  revalidatePath("/admin");
}
async function file(conversationId: string, by: string) {
  await db.report.upsert({ where: { conversationId_by: { conversationId, by } }, create: { conversationId, by }, update: { resolvedAt: null } });
}
export async function reportByVisitor(secret: string) {
  const c = await db.conversation.findUnique({ where: { visitorHash: sha(secret) } });
  if (c) await file(c.id, "visitor");
  redirect(`/c/${secret}?reported=1`);
}
export async function reportByOwner(id: string) {
  const user = await requireUser();
  const c = await db.conversation.findFirst({ where: { id, vehicle: { userId: user.id } } });
  if (c) await file(c.id, "owner");
  redirect(`/messages/${id}?reported=1`);
}
export async function deleteAccount(f: FormData) {
  const user = await requireUser();
  const good = (await allow(`delete:${user.id}`, 5, 900)) && (await bcrypt.compare(String(f.get("password")), user.passwordHash));
  if (!good) redirect("/account?delete=failed");
  await destroySession();
  await db.rateLimit.deleteMany({ where: { key: { endsWith: `:who:${user.email}` } } });
  await db.user.delete({ where: { id: user.id } }); // cascades to vehicles and messages
  redirect("/register");
}
