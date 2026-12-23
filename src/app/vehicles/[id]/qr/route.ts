import QRCode from "qrcode";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  const v = await db.vehicle.findFirst({ where: { id: (await params).id, userId: user.id } });
  if (!v) return new Response("Not found", { status: 404 });
  const pdf = new URL(req.url).searchParams.get("format") === "pdf";
  const png = await QRCode.toBuffer(`${process.env.APP_URL}/q/${v.qrToken}`, { width: 1200, margin: 4, errorCorrectionLevel: "Q" });
  let body: Uint8Array = png;
  if (pdf) {
    const mm = 72 / 25.4, W = 80 * mm, H = 100 * mm;
    const doc = await PDFDocument.create();
    const page = doc.addPage([W, H]);
    const bold = await doc.embedFont(StandardFonts.HelveticaBold);
    const blue = rgb(0.08, 0.28, 0.65), ink = rgb(0.09, 0.13, 0.18);
    const line = (s: string, y: number, size: number, color = ink) =>
      page.drawText(s, { x: (W - bold.widthOfTextAtSize(s, size)) / 2, y: y * mm, size, font: bold, color });
    page.drawRectangle({ x: 0, y: H - 22 * mm, width: W, height: 22 * mm, color: blue });
    line("Contacte o dono", 87, 17, rgb(1, 1, 1));
    line("Contact the owner", 81, 11, rgb(1, 0.77, 0));
    page.drawImage(await doc.embedPng(png), { x: 9 * mm, y: 14 * mm, width: 62 * mm, height: 62 * mm });
    line("Leia o código com a câmara", 9, 10);
    line("Scan with your phone camera", 4, 9);
    body = await doc.save();
  }
  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": pdf ? "application/pdf" : "image/png",
      "Content-Disposition": `attachment; filename="qr-${v.id.slice(-6)}.${pdf ? "pdf" : "png"}"`,
      "Cache-Control": "private, no-store",
    },
  });
}
