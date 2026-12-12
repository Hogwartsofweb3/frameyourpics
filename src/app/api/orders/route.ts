import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import {
  sendNewOrderStaffAlertEmail,
  sendOrderConfirmationEmail,
} from "@/lib/email";

const createOrderSchema = z.object({
  orderNumber: z.string().min(3),
  customerName: z.string().min(1),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(5),
  address: z.object({
    line1: z.string(),
    lgaArea: z.string(),
    city: z.string(),
    state: z.string(),
  }),
  subtotal: z.number().int().nonnegative(),
  deliveryFee: z.number().int().nonnegative(),
  vatRateSnapshot: z.number().min(0).max(30),
  vatAmount: z.number().int().nonnegative(),
  discount: z.number().int().nonnegative().default(0),
  total: z.number().int().nonnegative(),
  estimatedDelivery: z.string().optional(),
  paymentStatus: z.enum(["pending", "paid"]).default("pending"),
  items: z.array(
    z.object({
      productName: z.string(),
      sizeLabel: z.string(),
      dimensionsMm: z.string().optional(),
      matLabel: z.string().optional(),
      glassLabel: z.string().optional(),
      isEmptyFrame: z.boolean().default(false),
      quantity: z.number().int().positive(),
      sellingPrice: z.number().int().nonnegative(),
      costPriceSnapshot: z.number().int().nonnegative().default(0),
      printFileName: z.string().optional(),
      printFileKey: z.string().optional(),
      printWidthPx: z.number().int().optional(),
      printHeightPx: z.number().int().optional(),
      printFileSizeBytes: z.number().int().optional(),
      effectiveDpi: z.number().nullable().optional(),
      frameColorHex: z.string().optional(),
      frameImageUrl: z.string().optional(),
    })
  ),
});

export async function GET() {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ mode: "demo", orders: [] });
  }

  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*), order_events(*), fulfilment_tasks(*, suppliers(name))")
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error("[GET /api/orders] error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ mode: "live", orders: data || [] });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid order payload", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const payload = parsed.data;
    const supabase = createSupabaseAdminClient();

    if (!supabase) {
      return NextResponse.json({
        mode: "demo",
        orderNumber: payload.orderNumber,
      });
    }

    const { data: orderRow, error: orderErr } = await supabase
      .from("orders")
      .insert({
        order_number: payload.orderNumber,
        customer_name: payload.customerName,
        customer_email: payload.customerEmail,
        customer_phone: payload.customerPhone,
        subtotal: payload.subtotal,
        delivery_fee: payload.deliveryFee,
        vat_rate_snapshot: payload.vatRateSnapshot,
        vat_amount: payload.vatAmount,
        discount: payload.discount,
        total: payload.total,
        currency: "NGN",
        status: payload.paymentStatus === "paid" ? "order_received" : "pending_payment",
        payment_status: payload.paymentStatus,
        address_snapshot: payload.address,
        estimated_delivery: payload.estimatedDelivery || "3–5 business days",
      })
      .select("id, order_number")
      .single();

    if (orderErr || !orderRow) {
      console.error("[POST /api/orders] insert error:", orderErr);
      return NextResponse.json(
        { error: orderErr?.message || "Failed to save order" },
        { status: 500 }
      );
    }

    const itemsToInsert = payload.items.map((item) => ({
      order_id: orderRow.id,
      product_name: item.productName,
      size_label: item.sizeLabel,
      is_empty_frame: item.isEmptyFrame,
      quantity: item.quantity,
      selling_price: item.sellingPrice,
      cost_price_snapshot: item.costPriceSnapshot,
      specs_snapshot: {
        dimensionsMm: item.dimensionsMm,
        matLabel: item.matLabel,
        glassLabel: item.glassLabel,
        printFileName: item.printFileName,
        printFileKey: item.printFileKey,
        printWidthPx: item.printWidthPx,
        printHeightPx: item.printHeightPx,
        printFileSizeBytes: item.printFileSizeBytes,
        effectiveDpi: item.effectiveDpi,
        frameColorHex: item.frameColorHex,
        frameImageUrl: item.frameImageUrl,
      },
    }));

    const { data: insertedItems } = await supabase
      .from("order_items")
      .insert(itemsToInsert)
      .select("id");

    // Create fulfilment tasks for operator dispatch
    if (insertedItems && insertedItems.length > 0) {
      await supabase.from("fulfilment_tasks").insert(
        insertedItems.map((oi) => ({
          order_id: orderRow.id,
          order_item_id: oi.id,
          fulfilment_route: "hub",
          status: "awaiting_dispatch",
        }))
      );
    }

    await supabase.from("order_events").insert({
      order_id: orderRow.id,
      status: payload.paymentStatus === "paid" ? "order_received" : "pending_payment",
      title:
        payload.paymentStatus === "paid"
          ? "Order received & payment verified via Paystack"
          : "Order created — awaiting Paystack payment confirmation",
      is_customer_visible: true,
    });

    if (payload.paymentStatus === "paid") {
      const summary = payload.items
        .map((i) => `${i.quantity}× ${i.productName} (${i.sizeLabel})`)
        .join(", ");
      await Promise.allSettled([
        sendOrderConfirmationEmail({
          to: payload.customerEmail,
          customerName: payload.customerName,
          orderNumber: payload.orderNumber,
          totalNgn: payload.total,
          vatNgn: payload.vatAmount,
          estimatedDelivery: payload.estimatedDelivery || "3–5 business days",
          itemSummary: summary,
        }),
        sendNewOrderStaffAlertEmail({
          orderNumber: payload.orderNumber,
          customerName: payload.customerName,
          totalNgn: payload.total,
          itemSummary: summary,
        }),
      ]);
    }

    return NextResponse.json({
      mode: "live",
      id: orderRow.id,
      orderNumber: orderRow.order_number,
    });
  } catch (err) {
    console.error("[POST /api/orders] error:", err);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
