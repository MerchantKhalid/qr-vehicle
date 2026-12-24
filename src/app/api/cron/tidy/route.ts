import { tidyChats } from "@/lib/tidy";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  await tidyChats(true);
  return Response.json({ ok: true });
}
