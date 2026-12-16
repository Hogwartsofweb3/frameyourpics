import { Resend } from "resend";
import { formatNgn } from "@/lib/utils";

const RESEND_API_KEY = process.env.RESEND_API_KEY;
const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "FrameYourPics <orders@frameyourpics.com>";
const OPS_ALERT_EMAIL =
  process.env.OPS_ALERT_EMAIL ||
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ||
  "frameyourpics15@gmail.com";
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || "https://www.frameyourpics.com";

export function isResendConfigured(): boolean {
  return Boolean(
    RESEND_API_KEY &&
      !RESEND_API_KEY.startsWith("your-") &&
      !RESEND_API_KEY.includes("xxxx")
  );
}

function getResend() {
  if (!isResendConfigured()) return null;
  return new Resend(RESEND_API_KEY);
}

function wrapBrandHtml(title: string, bodyHtml: string) {
  return `
  <div style="background:#F9F7F3;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#232629;">
    <div style="max-width:580px;margin:0 auto;background:#FFFFFF;border:1px solid #DDD4C7;border-radius:16px;overflow:hidden;">
      <div style="background:#EFEAE2;padding:18px 28px;border-bottom:1px solid #DDD4C7;">
        <img src="${APP_URL}/brand/logo-horizontal.png" alt="FrameYourPics" style="height:28px;width:auto;vertical-align:middle;" />
        <span style="float:right;font-size:12px;line-height:28px;color:#8C735B;">frameyourpics.com</span>
      </div>
      <div style="padding:28px;">
        <h1 style="margin:0 0 12px;font-size:22px;color:#232629;">${title}</h1>
        ${bodyHtml}
      </div>
      <div style="background:#F9F7F3;padding:16px 28px;border-top:1px solid #EFEAE2;font-size:11px;color:#6E6962;">
        Questions about your order? Reply directly to this email or contact frameyourpics15@gmail.com.
      </div>
    </div>
  </div>`;
}

export async function sendOrderConfirmationEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  totalNgn: number;
  vatNgn: number;
  estimatedDelivery: string;
  itemSummary: string;
}) {
  const resend = getResend();
  if (!resend) return { skipped: true };

  return resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `Order Confirmed #${params.orderNumber} — FrameYourPics`,
    html: wrapBrandHtml(
      `Thank you for your order, ${params.customerName}!`,
      `
      <p style="font-size:14px;line-height:1.6;color:#4A4D50;">
        We have received your order <strong>#${params.orderNumber}</strong> and verified your payment via Paystack. Your untouched HD photo is secured and ready for our master framers.
      </p>
      <div style="background:#F9F7F3;border:1px solid #EFEAE2;border-radius:12px;padding:16px;margin:18px 0;font-size:13px;">
        <p style="margin:0 0 6px;"><strong>Item:</strong> ${params.itemSummary}</p>
        <p style="margin:0 0 6px;"><strong>VAT Included:</strong> ${formatNgn(params.vatNgn)}</p>
        <p style="margin:0 0 6px;"><strong>Total Paid:</strong> ${formatNgn(params.totalNgn)}</p>
        <p style="margin:0;"><strong>Estimated Delivery:</strong> ${params.estimatedDelivery}</p>
      </div>
      <a href="${APP_URL}/account/orders/${encodeURIComponent(params.orderNumber)}" style="display:inline-block;background:#232629;color:#FFFFFF;text-decoration:none;padding:12px 24px;border-radius:999px;font-size:13px;font-weight:600;">
        Track Your Order Live
      </a>
      `
    ),
  });
}

export async function sendNewOrderStaffAlertEmail(params: {
  orderNumber: string;
  customerName: string;
  totalNgn: number;
  itemSummary: string;
}) {
  const resend = getResend();
  if (!resend) return { skipped: true };

  return resend.emails.send({
    from: FROM_EMAIL,
    to: OPS_ALERT_EMAIL,
    subject: `[NEW PAID ORDER] #${params.orderNumber} (${formatNgn(params.totalNgn)})`,
    html: wrapBrandHtml(
      `New Paid Order #${params.orderNumber}`,
      `
      <p style="font-size:14px;color:#4A4D50;">
        <strong>Customer:</strong> ${params.customerName}<br/>
        <strong>Item:</strong> ${params.itemSummary}<br/>
        <strong>Total Paid:</strong> ${formatNgn(params.totalNgn)}
      </p>
      <p style="font-size:13px;color:#8C735B;">
        SLA Target: Review HD print file and dispatch to partner workshop within 2 business hours.
      </p>
      <a href="${APP_URL}/admin/orders" style="display:inline-block;background:#232629;color:#FFFFFF;text-decoration:none;padding:11px 22px;border-radius:999px;font-size:13px;font-weight:600;">
        Open Admin Order Inbox
      </a>
      `
    ),
  });
}

export async function sendOrderStatusUpdateEmail(params: {
  to: string;
  customerName: string;
  orderNumber: string;
  statusLabel: string;
  note?: string;
}) {
  const resend = getResend();
  if (!resend) return { skipped: true };

  return resend.emails.send({
    from: FROM_EMAIL,
    to: params.to,
    subject: `Order #${params.orderNumber} Update: ${params.statusLabel}`,
    html: wrapBrandHtml(
      `Your frame is now: ${params.statusLabel}`,
      `
      <p style="font-size:14px;line-height:1.6;color:#4A4D50;">
        Hi ${params.customerName}, your FrameYourPics order <strong>#${params.orderNumber}</strong> has moved to <strong>${params.statusLabel}</strong>.
      </p>
      ${params.note ? `<p style="font-size:13px;color:#5C5852;background:#F9F7F3;padding:12px;border-radius:10px;">${params.note}</p>` : ""}
      <a href="${APP_URL}/account/orders/${encodeURIComponent(params.orderNumber)}" style="display:inline-block;background:#232629;color:#FFFFFF;text-decoration:none;padding:11px 22px;border-radius:999px;font-size:13px;font-weight:600;">
        View Live Order Timeline
      </a>
      `
    ),
  });
}

export async function sendUnconfirmedVendorSlaAlertEmail(params: {
  overdueOrders: { orderNumber: string; supplierName: string; dispatchedAt: string }[];
}) {
  const resend = getResend();
  if (!resend || params.overdueOrders.length === 0) return { skipped: true };

  const listHtml = params.overdueOrders
    .map(
      (o) =>
        `<li style="margin-bottom:6px;"><strong>#${o.orderNumber}</strong> — ${o.supplierName} (Dispatched: ${o.dispatchedAt})</li>`
    )
    .join("");

  return resend.emails.send({
    from: FROM_EMAIL,
    to: OPS_ALERT_EMAIL,
    subject: `[12-HR SLA ALERT] ${params.overdueOrders.length} Unconfirmed Vendor Order(s)`,
    html: wrapBrandHtml(
      `Vendor Confirmation SLA Alert (>12 Hours)`,
      `
      <p style="font-size:14px;color:#4A4D50;">
        The following dispatched orders have not been confirmed by the assigned workshop within 12 hours. Please follow up or swap to the backup supplier:
      </p>
      <ul style="font-size:13px;color:#232629;padding-left:18px;">${listHtml}</ul>
      <a href="${APP_URL}/admin/orders" style="display:inline-block;background:#232629;color:#FFFFFF;text-decoration:none;padding:11px 22px;border-radius:999px;font-size:13px;font-weight:600;">
        Reassign in Order Inbox
      </a>
      `
    ),
  });
}
