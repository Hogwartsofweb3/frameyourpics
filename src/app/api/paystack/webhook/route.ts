import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";

/**
 * Signature-verified, idempotent Paystack webhook handler.
 * Verifies x-paystack-signature using HMAC-SHA512 before trusting any payment event.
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
      const reference = event.data?.reference;
      const amountKobo = event.data?.amount;
      const orderNumber = event.data?.metadata?.orderNumber;

      // Note: Once Supabase Service Role key is connected, update orders.payment_status = 'paid'
      // and orders.status = 'order_received' idempotently by provider_ref.
      console.log("[Paystack Webhook] Confirmed charge.success", {
        reference,
        orderNumber,
        amountNgn: amountKobo ? amountKobo / 100 : 0,
      });
    }

    return NextResponse.json({ received: true });
  } catch (err) {
    console.error("[Paystack Webhook] Parse error:", err);
    return NextResponse.json({ error: "Malformed webhook payload" }, { status: 400 });
  }
}
