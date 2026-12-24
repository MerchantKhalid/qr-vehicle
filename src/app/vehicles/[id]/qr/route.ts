import QRCode from "qrcode";
import { makeSticker } from "@/lib/sticker";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const v = await db.vehicle.findFirst({ where: { id: (await params).id, userId: user.id } });
  if (!v) return new Response("Not found", { status: 404 });
  const pdf = new URL(req.url).searchParams.get("format") === "pdf";
  const png = await QRCode.toBuffer(`${process.env.APP_URL}/q/${v.qrToken}`, { width: 1200, margin: 4, errorCorrectionLevel: "Q" });
  let body: Uint8Array = png;
  if (pdf) body = await makeSticker(png);
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": pdf ? "application/pdf" : "image/png",
      "Content-Disposition": `attachment; filename="qr-${v.id.slice(-6)}.${pdf ? "pdf" : "png"}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
