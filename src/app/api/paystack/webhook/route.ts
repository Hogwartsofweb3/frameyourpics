import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  sendNewOrderStaffAlertEmail,
  sendOrderConfirmationEmail,
} from "@/lib/email";

/**
 * Signature-verified, idempotent Paystack webhook handler.
 * Verifies x-paystack-signature using HMAC-SHA512, updates Supabase orders + payments,
 * and dispatches customer receipt & staff alert emails via Resend.
 */
export async function POST(req: NextRequest) {
  const secretKey = process.env.PAYSTACK_SECRET_KEY;
  if (!secretKey || secretKey.includes("xxxx") || secretKey.startsWith("your-")) {
    return NextResponse.json(
      { error: "Paystack secret key not configured" },
      { status: 503 }
    );
  }

  const rawBody = await req.text();
  const signature = req.headers.get("x-paystack-signature") || "";
  const expectedHash = crypto
    .createHmac("sha512", secretKey)
    .update(rawBody)
    .digest("hex");

  if (signature !== expectedHash) {
    return NextResponse.json({ error: "Invalid webhook signature" }, { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody);

    if (event.event === "charge.success") {
      const reference = String(event.data?.reference || "");
      const amountNgn = event.data?.amount ? Math.round(event.data.amount / 100) : 0;
      const orderNumber = String(event.data?.metadata?.orderNumber || "");

      const supabase = createSupabaseAdminClient();
      if (supabase && orderNumber) {
        // Idempotency check: skip if payment reference already processed
        const { data: existingPayment } = await supabase
          .from("payments")
          .select("id")
          .eq("provider_ref", reference)
          .maybeSingle();

        if (!existingPayment) {
          const { data: order } = await supabase
            .from("orders")
            .select("id, order_number, customer_name, customer_email, total, vat_amount, estimated_delivery")
            .eq("order_number", orderNumber)
            .maybeSingle();

          if (order) {
            await supabase
              .from("orders")
              .update({
                payment_status: "paid",
                status: "order_received",
                updated_at: new Date().toISOString(),
              })
              .eq("id", order.id);

            await supabase.from("payments").insert({
              order_id: order.id,
              provider: "paystack",
              provider_ref: reference,
              amount_ngn: amountNgn,
              status: "paid",
              raw_payload: event.data,
            });

            await supabase.from("order_events").insert({
              order_id: order.id,
              status: "order_received",
              title: `Payment verified via Paystack webhook (Ref: ${reference})`,
              is_customer_visible: true,
            });

            await Promise.allSettled([
              sendOrderConfirmationEmail({
                to: order.customer_email,
                customerName: order.customer_name,
                orderNumber: order.order_number,
                totalNgn: order.total,
                vatNgn: order.vat_amount,
                estimatedDelivery: order.estimated_delivery || "3–5 business days",
                itemSummary: `Order #${order.order_number}`,
              }),
              sendNewOrderStaffAlertEmail({
                orderNumber: order.order_number,
                customerName: order.customer_name,
                totalNgn: order.total,
                itemSummary: `Paystack Verified Ref: ${reference}`,
              }),
            ]);
          }
        }
      }
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Paystack Webhook] Parse error:", err);
    return NextResponse.json({ error: "Malformed webhook payload" }, { status: 400 });
  }
}
