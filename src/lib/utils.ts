import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { DpiRating } from "@/types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Deterministic Lagos timezone date formatting (prevents SSR/client hydration mismatches).
 */
export function formatLagosDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Africa/Lagos",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function formatLagosDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Africa/Lagos",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16);
  }
}

/**
 * Formats an integer amount in Nigerian Naira (e.g., 35000 -> "₦35,000").
 */
export function formatNgn(amount: number, showDecimals = false): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: showDecimals ? 2 : 0,
    maximumFractionDigits: showDecimals ? 2 : 0,
  }).format(safe);
}

/**
 * Computes effective print DPI for a photo printed at given millimetre dimensions.
 * Formula from v2.0 spec: effective_dpi = min(photo_width_px / print_width_in, photo_height_px / print_height_in)
 */
export function calculateEffectiveDpi(
  photoWidthPx: number,
  photoHeightPx: number,
  printWidthMm: number,
  printHeightMm: number,
  zoomScale = 1
): { dpi: number; rating: DpiRating; label: string; message: string } {
  if (!photoWidthPx || !photoHeightPx || !printWidthMm || !printHeightMm) {
    return {
      dpi: 0,
      rating: "low",
      label: "Unknown",
      message: "Upload a photo to check print resolution.",
    };
  }

  const widthIn = printWidthMm / 25.4;
  const heightIn = printHeightMm / 25.4;
  const effectiveScale = Math.max(zoomScale, 1);

  const dpiX = photoWidthPx / effectiveScale / widthIn;
  const dpiY = photoHeightPx / effectiveScale / heightIn;
  const dpi = Math.round(Math.min(dpiX, dpiY));

  if (dpi >= 300) {
    return {
      dpi,
      rating: "excellent",
      label: `Excellent (${dpi} DPI)`,
      message: "Sharp, gallery-grade print quality.",
    };
  }
  if (dpi >= 200) {
    return {
      dpi,
      rating: "good",
      label: `Good (${dpi} DPI)`,
      message: "Great sharpness for most viewing distances.",
    };
  }
  if (dpi >= 120) {
    return {
      dpi,
      rating: "fair",
      label: `Fair (${dpi} DPI)`,
      message: "Acceptable for larger prints viewed from a distance.",
    };
  }
  return {
    dpi,
    rating: "low",
    label: `Low (${dpi} DPI)`,
    message: "Low resolution for this size. Consider a smaller frame or higher-res photo.",
  };
}

/**
 * Calculates order totals with configurable VAT (default 7.5%).
 */
export function calculateOrderTotals(params: {
  subtotal: number;
  deliveryFee: number;
  discount?: number;
  vatEnabled: boolean;
  vatRate: number;
}) {
  const subtotal = Math.max(0, Math.round(params.subtotal));
  const discount = Math.min(subtotal, Math.max(0, Math.round(params.discount ?? 0)));
  const discountedSubtotal = subtotal - discount;
  const deliveryFee = Math.max(0, Math.round(params.deliveryFee));
  const vatAmount = params.vatEnabled
    ? Math.round((discountedSubtotal * params.vatRate) / 100)
    : 0;
  const total = discountedSubtotal + deliveryFee + vatAmount;

  return {
    subtotal,
    discount,
    deliveryFee,
    vatAmount,
    vatRate: params.vatEnabled ? params.vatRate : 0,
    total,
  };
}

/**
 * Builds a WhatsApp click-to-chat URL with prefilled Supplier Dispatch text (Appendix E format).
 */
export function buildSupplierWhatsAppUrl(params: {
  supplierWhatsapp: string;
  supplierName: string;
  orderNumber: string;
  neededBy: string;
  frameName: string;
  sizeLabel: string;
  quantity: number;
  matLabel: string;
  glassLabel: string;
  printFileUrl: string;
  previewUrl: string;
  deliveryInstructions: string;
}): string {
  const cleanPhone = params.supplierWhatsapp.replace(/[^0-9]/g, "");
  const message = [
    `Hello ${params.supplierName}, new framing request from FrameYourPics:`,
    "",
    `Order: #${params.orderNumber} | Needed at Hub by: ${params.neededBy}`,
    `Frame: ${params.frameName} | Size: ${params.sizeLabel} | Qty: ${params.quantity}`,
    `Mat: ${params.matLabel} | Glass: ${params.glassLabel}`,
    "",
    `UNCOMPRESSED ORIGINAL HD PHOTO (7-day link — print at full HD resolution):`,
    `${params.printFileUrl}`,
    "",
    `Order Sheet PDF: ${params.previewUrl}`,
    `Handoff: ${params.deliveryInstructions}`,
    `Packaging: Corner protectors, rigid wrap, clean dust-free glazing`,
    "",
    `Please reply "OK" with your confirmed completion date.`,
  ].join("\n");

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
