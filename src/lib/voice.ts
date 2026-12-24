export const callsEnabled = () =>
  Boolean(process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN && process.env.TWILIO_FROM_NUMBER);
export async function call(to: string, twiml: string) {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: auth, TWILIO_FROM_NUMBER: from, TWILIO_API_BASE: base = "https://api.twilio.com" } = process.env;
  const res = await fetch(`${base}/2010-04-01/Accounts/${sid}/Calls.json`, {
    method: "POST",
    headers: { Authorization: "Basic " + Buffer.from(`${sid}:${auth}`).toString("base64") },
    body: new URLSearchParams({ To: to, From: from!, Twiml: `<Response>${twiml}</Response>`, TimeLimit: "300" }),
  });
  if (!res.ok) throw new Error(`Call failed: ${res.status}`);
  const made = (await res.json().catch(() => null)) as { sid?: string } | null;
  return made?.sid;
}

export type CallStage = "ringing" | "connecting" | "connected" | "ended" | "missed" | "failed";
async function twilio(path: string) {
  const { TWILIO_ACCOUNT_SID: sid, TWILIO_AUTH_TOKEN: auth, TWILIO_API_BASE: base = "https://api.twilio.com" } = process.env;
  const res = await fetch(`${base}/2010-04-01/Accounts/${sid}/${path}`, {
    headers: { Authorization: "Basic " + Buffer.from(`${sid}:${auth}`).toString("base64") }, cache: "no-store",
  });
  if (!res.ok) throw new Error(`Status failed: ${res.status}`);
  return res.json();
}
/** Looks at the owner's call, and at the visitor's call once the owner has pressed 1. */
export async function callStage(id: string): Promise<CallStage> {
  const owner = await twilio(`Calls/${id}.json`);
  const visitor = (await twilio(`Calls.json?ParentCallSid=${id}`)).calls?.[0];
  if (visitor) {
    if (visitor.status === "in-progress") return "connected";
    if (visitor.status === "completed") return "ended";
    return ["queued", "initiated", "ringing"].includes(visitor.status) ? "connecting" : "failed";
  }
  return ["queued", "initiated", "ringing", "in-progress"].includes(owner.status) ? "ringing" : "missed";
}
