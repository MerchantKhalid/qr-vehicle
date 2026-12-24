import webpush from "web-push";
import { db } from "./db";

export async function sendPush(userId: string, title: string, body: string, url: string) {
  const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  if (!publicKey || !privateKey) return;
  // The message is already saved, so a push failure must not lose it.
  try {
    const subs = await db.pushSubscription.findMany({ where: { userId } });
    const payload = JSON.stringify({ title: `🚨 ${title}`, body: body || "Nova mensagem / New message", url });
    await Promise.all(subs.map(async ({ endpoint, p256dh, auth }) => {
      try {
        await webpush.sendNotification({ endpoint, keys: { p256dh, auth } }, payload, {
          vapidDetails: { subject: process.env.APP_URL?.startsWith("https://") ? process.env.APP_URL : "mailto:rabbykhalidhasan@gmail.com", publicKey, privateKey },
          urgency: "high",
          TTL: 3600,
          timeout: 5000,
        });
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await db.pushSubscription.deleteMany({ where: { endpoint } });
        else console.error(e);
      }
    }));
  } catch (e) { console.error(e); }
}