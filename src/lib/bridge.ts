import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

// The visitor's number travels to Twilio and back encrypted, so it needs no database table.
const key = () => createHash("sha256").update(`bridge:${process.env.TWILIO_AUTH_TOKEN}`).digest();

export function seal(phone: string, minutes = 5) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([c.update(JSON.stringify([phone, Date.now() + minutes * 60_000])), c.final()]);
  return Buffer.concat([iv, c.getAuthTag(), data]).toString("base64url");
}

/** The visitor's number, or null when the value was changed or is too old. */
export function open(value: string) {
  try {
    const b = Buffer.from(value, "base64url");
    const d = createDecipheriv("aes-256-gcm", key(), b.subarray(0, 12), { authTagLength: 16 });
    d.setAuthTag(b.subarray(12, 28));
    const [phone, until] = JSON.parse(Buffer.concat([d.update(b.subarray(28)), d.final()]).toString());
    return Date.now() < until ? String(phone) : null;
  } catch { return null; }
}

/** What the owner hears. Without a key press the call ends and the visitor is not called. */
export function bridgeTwiml(phone: string) {
  const say = '<Say language="pt-PT">Alguém quer falar consigo sobre o seu veículo. Prima 1 para falar.</Say>';
  const action = `${process.env.APP_URL}/api/call/connect?t=${seal(phone)}`;
  return `<Gather numDigits="1" timeout="6" action="${action}" method="POST">${say}<Pause length="2"/>${say}</Gather><Hangup/>`;
}
