export async function sendMail(to: string, subject: string, text: string, html?: string) {
  const key = process.env.BREVO_API_KEY;
  if (!key) {
    if (process.env.VERCEL_ENV === "production") throw new Error("BREVO_API_KEY is missing");
    console.log(`[mail not sent, no API key] to=${to} | ${subject} | ${text}`);
    return;
  }
  // MAIL_FROM is "name <address>" or just the address.
  const from = process.env.MAIL_FROM ?? "";
  const m = from.match(/^(.*)<(.+)>\s*$/);
  const sender = m ? { name: m[1].trim() || "QR Vehicle", email: m[2].trim() } : { name: "QR Vehicle", email: from.trim() };
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ sender, to: [{ email: to }], subject, textContent: text, htmlContent: html }),
  });
  if (!res.ok) throw new Error(`Email failed: ${res.status} ${await res.text()}`);
}
