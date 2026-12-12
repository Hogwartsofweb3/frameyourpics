import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { sendUnconfirmedVendorSlaAlertEmail } from "@/lib/email";

/**
 * Vercel Cron route (runs every 2 hours via vercel.json).
 * Checks for dispatched fulfilment_tasks unconfirmed for >12 hours and alerts Ops staff.
 */
export async function GET(req: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret) {
    const authHeader = req.headers.get("authorization");
    if (authHeader !== `Bearer ${cronSecret}`) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({
      mode: "demo",
      checked: 0,
      message: "Supabase service role key not configured yet.",
    });
  }

  const cutoffIso = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();

  const { data: overdue, error } = await supabase
    .from("fulfilment_tasks")
    .select("id, dispatched_at, orders(order_number), suppliers(name)")
    .eq("status", "dispatched")
    .is("confirmed_at", null)
    .lt("dispatched_at", cutoffIso);

  if (error) {
    console.error("[SLA Cron] query error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const formatted = (overdue || []).map((row: Record<string, unknown>) => {
    const ord = row.orders as { order_number?: string } | null;
    const sup = row.suppliers as { name?: string } | null;
    return {
      orderNumber: ord?.order_number || String(row.id),
      supplierName: sup?.name || "Assigned Workshop",
      dispatchedAt: String(row.dispatched_at || ""),
    };
  });

  if (formatted.length > 0) {
    await sendUnconfirmedVendorSlaAlertEmail({ overdueOrders: formatted });
  }

  return NextResponse.json({
    ok: true,
    overdueCount: formatted.length,
    alerted: formatted.length > 0,
  });
}
