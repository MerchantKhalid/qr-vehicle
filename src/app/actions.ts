"use server";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { consumeToken, createSession, destroySession, issueToken } from "@/lib/auth";
import { allow } from "@/lib/rate-limit";
import { sendMail } from "@/lib/mail";
import { authMail, type MailKind } from "@/lib/auth-mail";
import { getLang, type Key } from "@/lib/i18n";

export type State = { msg?: Key };
const email = z.string().trim().toLowerCase().email().max(254);
const password = z.string().min(10).refine((p) => Buffer.byteLength(p) <= 72);
const DUMMY = bcrypt.hashSync("not-a-real-password", 12);

// The IP header is trustworthy only behind a proxy that sets it (e.g. Vercel).
async function limited(action: string, who: string) {
  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0] ?? "local";
  const a = await allow(`${action}:ip:${ip}`, 20, 900);
  const b = await allow(`${action}:who:${who}`, 5, 900);
  return !(a && b);
}
async function mail(to: string, kind: MailKind, path: string) {
  const m = authMail(kind, await getLang(), `${process.env.APP_URL}${path}`);
  await sendMail(to, m.subject, m.text, m.html);
}
async function mailLink(userId: string, to: string, type: "verify" | "reset") {
  await mail(to, type, `/${type}?token=${await issueToken(userId, type)}`);
}
// Remembers the address for the "check your email" screen, without putting it in the URL.
async function setPending(address: string) {
  (await cookies()).set("pending_email", address, {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 3600, secure: process.env.APP_URL?.startsWith("https://"),
  });
}
export async function register(_: State, f: FormData): Promise<State> {
  const p = z.object({ email, password }).safeParse(Object.fromEntries(f));
  if (!p.success) return { msg: "invalid" };
  if (await limited("register", p.data.email)) return { msg: "limited" };
  const passwordHash = await bcrypt.hash(p.data.password, 12);
  const old = await db.user.findUnique({ where: { email: p.data.email } });
  try {
    if (old?.verifiedAt) {
      // Same screen either way, so nobody can find out who has an account. Only the owner of the inbox learns it.
      await mail(old.email, "exists", "/login");
    } else {
      // An unverified account is overwritten, so nobody can squat someone else's address.
      const u = await db.user.upsert({ where: { email: p.data.email }, create: { email: p.data.email, passwordHash }, update: { passwordHash } });
      await mailLink(u.id, u.email, "verify");
    }
  } catch (err) {
    console.error(err);
    return { msg: "mailFail" };
  }
  await setPending(p.data.email);
  redirect("/login?sent=1");
}
export async function resend(_: State, f: FormData): Promise<State> {
  const e = email.safeParse(f.get("email"));
  if (!e.success) return { msg: "invalid" };
  if (await limited("resend", e.data)) return { msg: "limited" };
  const u = await db.user.findUnique({ where: { email: e.data } });
  try {
    if (u && !u.verifiedAt) await mailLink(u.id, u.email, "verify");
  } catch (err) {
    console.error(err);
    return { msg: "mailFail" };
  }
  await setPending(e.data);
  return { msg: "checkMail" };
}
export async function login(_: State, f: FormData): Promise<State> {
  const e = email.safeParse(f.get("email"));
  const pw = String(f.get("password") ?? "");
  if (!e.success) return { msg: "badLogin" };
  if (await limited("login", e.data)) return { msg: "limited" };
  const u = await db.user.findUnique({ where: { email: e.data } });
  const ok = await bcrypt.compare(pw, u?.passwordHash ?? DUMMY);
  if (!u || !ok || u.suspendedAt) return { msg: "badLogin" };
  // Only someone who knows the password gets this far, so it is safe to say the email is unconfirmed.
  if (!u.verifiedAt) {
    await setPending(u.email);
    redirect("/check-email");
  }
  await createSession(u.id);
  (await cookies()).delete("pending_email");
  redirect("/dashboard");
}
export async function forgot(_: State, f: FormData): Promise<State> {
  const e = email.safeParse(f.get("email"));
  if (!e.success) return { msg: "invalid" };
  if (await limited("forgot", e.data)) return { msg: "limited" };
  const u = await db.user.findUnique({ where: { email: e.data } });
  // A send failure is only logged: showing it would reveal that the account exists.
  if (u) await mailLink(u.id, u.email, "reset").catch(console.error);
  return { msg: "checkMail" };
}
export async function reset(_: State, f: FormData): Promise<State> {
  const p = password.safeParse(f.get("password"));
  if (!p.success) return { msg: "invalid" };
  const id = await consumeToken(String(f.get("token")), "reset");
  if (!id) return { msg: "expired" };
  await db.user.update({ where: { id }, data: { passwordHash: await bcrypt.hash(p.data, 12), verifiedAt: new Date() } });
  await db.session.deleteMany({ where: { userId: id } });
  return { msg: "done" };
}
export async function verify(_: State, f: FormData): Promise<State> {
  const id = await consumeToken(String(f.get("token")), "verify");
  if (!id) return { msg: "expired" };
  await db.user.update({ where: { id }, data: { verifiedAt: new Date() } });
  return { msg: "done" };
}
export async function logout() {
  await destroySession();
  redirect("/login");
}
export async function setLang(f: FormData) {
  (await cookies()).set("lang", f.get("lang") === "en" ? "en" : "pt", { path: "/", maxAge: 31536000 });
}
