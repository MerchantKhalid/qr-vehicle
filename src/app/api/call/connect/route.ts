import { open } from "@/lib/bridge";

/** Twilio calls this after the owner presses a key. */
export async function POST(req: Request) {
  const digit = (await req.formData()).get("Digits");
  const phone = open(new URL(req.url).searchParams.get("t") ?? "");
  const twiml = digit === "1" && phone
    ? `<Dial callerId="${process.env.TWILIO_FROM_NUMBER}" timeLimit="300">${phone}</Dial>`
    : "<Hangup/>";
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><Response>${twiml}</Response>`, { headers: { "Content-Type": "text/xml" } });
}
