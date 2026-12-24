import { PDFDocument, StandardFonts, rgb } from "pdf-lib";

/** 80 × 100 mm sticker. Positions use a 480 × 600 grid, measured from the top. */
export async function makeSticker(qrPng: Uint8Array) {
  const s = (80 * 72) / 25.4 / 480; // PDF points per grid unit
  const doc = await PDFDocument.create();
  const page = doc.addPage([480 * s, 600 * s]);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const yellow = rgb(1, 0.77, 0), blue = rgb(0.078, 0.278, 0.651), ink = rgb(0.09, 0.133, 0.176), white = rgb(1, 1, 1);
  const box = (x: number, top: number, w: number, h: number, color: ReturnType<typeof rgb>) =>
    page.drawRectangle({ x: x * s, y: (600 - top - h) * s, width: w * s, height: h * s, color });
  const line = (text: string, baseline: number, size: number, color = ink) =>
    page.drawText(text, { x: (480 * s - font.widthOfTextAtSize(text, size * s)) / 2, y: (600 - baseline) * s, size: size * s, font, color });

  box(0, 0, 480, 600, ink);
  box(8, 8, 464, 584, yellow);
  box(8, 8, 464, 168, blue);
  line("A bloquear?", 98, 58, white);
  line("Blocking you?", 146, 34, yellow);
  box(96, 195, 288, 288, ink);
  box(101, 200, 278, 278, white);
  page.drawImage(await doc.embedPng(qrPng), { x: 106 * s, y: (600 - 473) * s, width: 268 * s, height: 268 * s });
  line("Leia e avise o dono", 537, 34);
  line("Scan to tell the owner", 568, 22);
  return doc.save();
}
