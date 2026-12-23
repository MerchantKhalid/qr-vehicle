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
}
