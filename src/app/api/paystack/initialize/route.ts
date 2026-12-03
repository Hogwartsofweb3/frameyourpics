import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { calculateOrderTotals } from "@/lib/utils";

const initSchema = z.object({
  email: z.string().email(),
  orderNumber: z.string().min(3),
  subtotal: z.number().int().nonnegative(),
  deliveryFee: z.number().int().nonnegative(),
  discount: z.number().int().nonnegative().default(0),
  vatEnabled: z.boolean().default(true),
  vatRate: z.number().min(0).max(30).default(7.5),
  callbackUrl: z.string().url().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = initSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid checkout payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const totals = calculateOrderTotals(parsed.data);
    const secretKey = process.env.PAYSTACK_SECRET_KEY;

    // Live Paystack initialization when secret key is configured
    if (secretKey && !secretKey.includes("xxxx") && !secretKey.startsWith("your-")) {
      const paystackRes = await fetch("https://api.paystack.co/transaction/initialize", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${secretKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: parsed.data.email,
          amount: totals.total * 100, // Paystack uses kobo
          reference: `${parsed.data.orderNumber}-${Date.now()}`,
          currency: "NGN",
          callback_url:
            parsed.data.callbackUrl ||
            `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/checkout/success/${parsed.data.orderNumber}`,
          metadata: {
            orderNumber: parsed.data.orderNumber,
            vatRate: totals.vatRate,
            vatAmount: totals.vatAmount,
          },
        }),
      });

      const data = await paystackRes.json();
      if (!paystackRes.ok || !data.status) {
        return NextResponse.json(
          { error: data.message || "Paystack initialization failed" },
          { status: 502 }
        );
      }

      return NextResponse.json({
        mode: "live",
        authorizationUrl: data.data.authorization_url,
        reference: data.data.reference,
        totals,
      });
    }

    // Demo fallback when Paystack key is not yet added in .env.local
    return NextResponse.json({
      mode: "demo",
      reference: `DEMO-${parsed.data.orderNumber}-${Date.now()}`,
      totals,
    });
  } catch (err) {
    console.error("[Paystack initialize] error:", err);
    return NextResponse.json(
      { error: "Payment initialization failed" },
      { status: 500 }
    );
  }
}
