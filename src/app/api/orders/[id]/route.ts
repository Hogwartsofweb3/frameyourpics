import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendOrderStatusUpdateEmail } from "@/lib/email";

const patchOrderSchema = z.object({
  status: z
    .enum([
      "pending_payment",
      "order_received",
      "confirmed",
      "in_production",
      "quality_check",
      "out_for_delivery",
      "delivered",
      "cancelled",
      "refunded",
    ])
    .optional(),
  note: z.string().optional(),
  courier: z.string().optional(),
  trackingRef: z.string().optional(),
  fulfilmentRoute: z.enum(["hub", "direct", "hybrid"]).optional(),
  proofOfDeliveryUrl: z.string().optional(),
});

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const body = await req.json();
  const parsed = patchOrderSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid update payload", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ mode: "demo", updated: true });
  }

  const { data: existing } = await supabase
    .from("orders")
    .select("id, order_number, customer_name, customer_email, status")
    .or(`id.eq.${id},order_number.eq.${id}`)
    .single();

  if (!existing) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }

  const patch = parsed.data;

  if (patch.status) {
    await supabase
      .from("orders")
      .update({ status: patch.status, updated_at: new Date().toISOString() })
      .eq("id", existing.id);

    await supabase.from("order_events").insert({
      order_id: existing.id,
      status: patch.status,
      title: patch.note || `Order updated to ${patch.status.replace(/_/g, " ")}`,
      is_customer_visible: true,
    });

    if (
      ["confirmed", "in_production", "out_for_delivery", "delivered"].includes(
        patch.status
      )
    ) {
      await sendOrderStatusUpdateEmail({
        to: existing.customer_email,
        customerName: existing.customer_name,
        orderNumber: existing.order_number,
        statusLabel: patch.status.replace(/_/g, " ").toUpperCase(),
        note: patch.note,
      }).catch(() => {});
    }
  }

  if (patch.courier || patch.trackingRef || patch.fulfilmentRoute) {
    await supabase.from("shipments").upsert(
      {
        order_id: existing.id,
        fulfilment_route: patch.fulfilmentRoute || "hub",
        courier: patch.courier || "",
        tracking_ref: patch.trackingRef || null,
        proof_of_delivery_url: patch.proofOfDeliveryUrl || null,
        status: patch.status === "delivered" ? "delivered" : "in_transit",
      },
      { onConflict: "order_id" }
    );
  }

  return NextResponse.json({ mode: "live", id: existing.id, updated: true });
}
