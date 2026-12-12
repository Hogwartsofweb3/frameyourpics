import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_STORE_SETTINGS } from "@/lib/mock-data";

const settingsSchema = z.object({
  vatEnabled: z.boolean().optional(),
  vatRate: z.number().min(0).max(30).optional(),
  defaultMarginPercent: z.number().min(0).max(90).optional(),
  supportWhatsapp: z.string().optional(),
  supportEmail: z.string().email().optional(),
  hubAddress: z.string().optional(),
  lowDpiBlockCheckout: z.boolean().optional(),
});

export async function GET() {
  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ mode: "demo", settings: DEFAULT_STORE_SETTINGS });
  }

  const { data, error } = await supabase
    .from("store_settings")
    .select("*")
    .eq("id", 1)
    .single();

  if (error || !data) {
    return NextResponse.json({ mode: "demo", settings: DEFAULT_STORE_SETTINGS });
  }

  return NextResponse.json({
    mode: "live",
    settings: {
      brandName: data.brand_name,
      vatEnabled: data.vat_enabled,
      vatRate: Number(data.vat_rate),
      defaultMarginPercent: Number(data.default_margin_percent),
      supportWhatsapp: data.support_whatsapp,
      supportEmail: data.support_email,
      hubAddress: data.hub_address,
      lowDpiBlockCheckout: data.low_dpi_block_checkout,
    },
  });
}

export async function PATCH(req: NextRequest) {
  const body = await req.json();
  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings" }, { status: 400 });
  }

  const supabase = createSupabaseAdminClient();
  if (!supabase) {
    return NextResponse.json({ mode: "demo", updated: true });
  }

  const p = parsed.data;
  const updateRow: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (p.vatEnabled !== undefined) updateRow.vat_enabled = p.vatEnabled;
  if (p.vatRate !== undefined) updateRow.vat_rate = p.vatRate;
  if (p.defaultMarginPercent !== undefined) {
    updateRow.default_margin_percent = p.defaultMarginPercent;
  }
  if (p.supportWhatsapp !== undefined) updateRow.support_whatsapp = p.supportWhatsapp;
  if (p.supportEmail !== undefined) updateRow.support_email = p.supportEmail;
  if (p.hubAddress !== undefined) updateRow.hub_address = p.hubAddress;
  if (p.lowDpiBlockCheckout !== undefined) {
    updateRow.low_dpi_block_checkout = p.lowDpiBlockCheckout;
  }

  const { error } = await supabase.from("store_settings").update(updateRow).eq("id", 1);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ mode: "live", updated: true });
}
