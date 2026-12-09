import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { createSignedDownloadUrl } from "@/lib/storage";
import { INITIAL_ORDERS } from "@/lib/mock-data";

/**
 * Generates a standardized A4 Supplier Order Sheet PDF for operations dispatch.
 * Includes exact frame specs, dimensions, mat/glass, packaging instructions, and
 * a 7-day expiring Cloudflare R2 signed print-file link.
 */
export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const search = req.nextUrl.searchParams;

  const order =
    INITIAL_ORDERS.find((o) => o.id === id || o.orderNumber === id) ||
    INITIAL_ORDERS[0];

  const orderNumber = search.get("orderNumber") || order.orderNumber;
  const supplierName = search.get("supplierName") || order.supplierName || "Partner Workshop";
  const neededBy = search.get("neededBy") || order.expectedReadyAt || "Within 3 business days";
  const firstItem = order.items[0];
  const frameName = search.get("frameName") || firstItem?.productName || "Custom Frame";
  const sizeLabel = search.get("sizeLabel") || firstItem?.sizeLabel || "A3";
  const dimensionsMm = search.get("dimensionsMm") || firstItem?.dimensionsMm || "297 x 420 mm";
  const matLabel = search.get("matLabel") || firstItem?.matLabel || "Archival Off-White (50mm)";
  const glassLabel = search.get("glassLabel") || firstItem?.glassLabel || "Standard Clear Glass";
  const printKey =
    search.get("printKey") || firstItem?.printFileKey || `originals/${orderNumber}/hd-print.jpg`;
  const signedPrintUrl = await createSignedDownloadUrl(printKey, 604800);

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595.28, 841.89]); // A4 portrait
  const fontRegular = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const charcoal = rgb(0.14, 0.15, 0.16);
  const muted = rgb(0.4, 0.38, 0.35);
  const accent = rgb(0.55, 0.45, 0.36);

  // Header band
  page.drawRectangle({
    x: 0,
    y: 760,
    width: 595.28,
    height: 82,
    color: rgb(0.94, 0.92, 0.89),
  });

  page.drawText("FRAMEYOURPICS — SUPPLIER ORDER SHEET", {
    x: 42,
    y: 802,
    size: 16,
    font: fontBold,
    color: charcoal,
  });

  page.drawText(`Order Ref: #${orderNumber}   |   Needed By: ${neededBy}`, {
    x: 42,
    y: 780,
    size: 10,
    font: fontRegular,
    color: muted,
  });

  let y = 720;
  const drawRow = (label: string, value: string) => {
    page.drawText(label, { x: 42, y, size: 10, font: fontBold, color: accent });
    page.drawText(value, { x: 185, y, size: 10, font: fontRegular, color: charcoal });
    y -= 24;
  };

  drawRow("ASSIGNED WORKSHOP", supplierName);
  drawRow("FULFILMENT WORKFLOW", "VENDOR FRAMES -> DELIVERS TO FRAMEYOURPICS HUB");
  drawRow("FRAME MOULDING", frameName);
  drawRow("SIZE & DIMENSIONS", `${sizeLabel} (${dimensionsMm.replace("×", "x")})`);
  drawRow("QUANTITY", String(firstItem?.quantity || 1));
  drawRow("MAT / MOUNT", matLabel);
  drawRow("GLAZING", glassLabel);
  drawRow("ORDER TYPE", firstItem?.isEmptyFrame ? "EMPTY FRAME ONLY" : "FULL HD PRINT + FRAME ASSEMBLY");

  y -= 14;
  page.drawText("PRINT-READY FILE (PRIVATE SIGNED LINK — EXPIRES IN 7 DAYS)", {
    x: 42,
    y,
    size: 10,
    font: fontBold,
    color: charcoal,
  });
  y -= 18;
  page.drawText(signedPrintUrl.slice(0, 92), {
    x: 42,
    y,
    size: 8.5,
    font: fontRegular,
    color: muted,
  });

  y -= 36;
  page.drawText("QUALITY & PACKAGING CHECKLIST", {
    x: 42,
    y,
    size: 10,
    font: fontBold,
    color: charcoal,
  });
  y -= 20;

  const checklist = [
    "[ ] Mitred corners tightly aligned with zero gaps or chips",
    "[ ] Glass / acrylic thoroughly cleaned inside & out (dust-free)",
    "[ ] Hanging hardware & backing clips securely installed",
    "[ ] Corner protectors + rigid cardboard wrap + FRAGILE label applied",
    "[ ] Deliver to FrameYourPics Lekki Hub: 12 Bishop Street, Lekki Phase 1, Lagos",
  ];

  for (const line of checklist) {
    page.drawText(line, { x: 42, y, size: 9.5, font: fontRegular, color: charcoal });
    y -= 18;
  }

  page.drawText(
    "Confidentiality Notice: Customer photographs are strictly confidential under NDPA 2023 and must be deleted after fulfilment.",
    { x: 42, y: 42, size: 8, font: fontRegular, color: muted }
  );

  const pdfBytes = await pdfDoc.save();

  return new NextResponse(Buffer.from(pdfBytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="FrameYourPics-OrderSheet-${orderNumber}.pdf"`,
    },
  });
}
