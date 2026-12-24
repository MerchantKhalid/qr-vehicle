import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "./db";

export const sha = (v: string) => createHash("sha256").update(v).digest("hex");
const newToken = () => randomBytes(32).toString("base64url");

export async function createSession(userId: string) {
  const value = newToken();
  const expiresAt = new Date(Date.now() + 7 * 864e5);
  await db.session.create({ data: { id: sha(value), userId, expiresAt } });
  (await cookies()).set("session", value, {
    httpOnly: true, sameSite: "lax", path: "/", expires: expiresAt,
    secure: process.env.APP_URL?.startsWith("https://"),
  });
}
export async function destroySession() {
  const jar = await cookies();
  const v = jar.get("session")?.value;
  if (v) await db.session.deleteMany({ where: { id: sha(v) } });
  jar.delete("session");
}
/** The signed-in user, or null. */
export async function getUser() {
  const v = (await cookies()).get("session")?.value;
  const s = v ? await db.session.findUnique({ where: { id: sha(v) }, include: { user: true } }) : null;
  if (!s || s.expiresAt < new Date() || s.user.suspendedAt) return null;
  return s.user;
}
export async function requireUser() {
  return (await getUser()) ?? redirect("/login");
}
export async function issueToken(userId: string, type: "verify" | "reset") {
  const value = newToken();
  const ttl = type === "reset" ? 36e5 : 864e5;
  await db.token.deleteMany({ where: { userId, type } });
  await db.token.create({ data: { id: sha(value), userId, type, expiresAt: new Date(Date.now() + ttl) } });
  return value;
}
/** Single use: only one caller can delete the row. */
export async function consumeToken(value: string, type: "verify" | "reset" | "phone") {
  const where = { id: sha(value), type, expiresAt: { gt: new Date() } };
  const t = await db.token.findFirst({ where });
  if (!t || (await db.token.deleteMany({ where })).count !== 1) return null;
  return t.userId;
}
