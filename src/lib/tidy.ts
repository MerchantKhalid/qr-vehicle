import { db } from "./db";

const DAY = 864e5;
/** Days an ended chat is kept. 0 (not set) means nothing is deleted. */
export const keepDays = () => Math.max(0, Math.floor(Number(process.env.CHAT_RETENTION_DAYS) || 0));
/** True when the chat ended by itself, not by the owner. */
export const wentQuiet = (c: { closedAt: Date | null; updatedAt: Date }) =>
  Boolean(c.closedAt) && c.closedAt!.getTime() - c.updatedAt.getTime() >= DAY - 1000;

let last = 0;
export async function tidyChats(force = false) {
  if (!force && Date.now() - last < 60_000) return;
  last = Date.now();
  // Remove expired sign-in data.
  const expired = new Date();
  await db.session.deleteMany({ where: { expiresAt: { lt: expired } } });
  await db.token.deleteMany({ where: { expiresAt: { lt: expired } } });
  await db.rateLimit.deleteMany({ where: { resetAt: { lt: expired } } });
  // Raw SQL leaves updatedAt alone, so the inbox order does not change.
  await db.$executeRaw`UPDATE "Conversation" SET "closedAt" = "updatedAt" + interval '24 hours'
    WHERE "closedAt" IS NULL AND "updatedAt" < ${new Date(Date.now() - DAY)}`;
  // Internet address fingerprints are kept for one day only.
  await db.$executeRaw`UPDATE "Conversation" SET "ipHash" = NULL WHERE "ipHash" IS NOT NULL AND "updatedAt" < ${new Date(Date.now() - DAY)}`;
  await db.block.updateMany({ where: { ipUntil: { lt: new Date() } }, data: { ipHash: null } });
  // Read chats leave the inbox 1 hour after the last activity. Unread and reported ones stay.
  await db.conversation.deleteMany({
    where: { unread: false, updatedAt: { lt: new Date(Date.now() - 36e5) }, reports: { none: { resolvedAt: null } } },
  });
  const days = keepDays();
  if (!days) return;
  // Chats with an unresolved abuse report are kept until an admin resolves it.
  await db.conversation.deleteMany({
    where: { closedAt: { lt: new Date(Date.now() - days * DAY) }, reports: { none: { resolvedAt: null } } },
  });
}
