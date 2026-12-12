import { NextResponse } from "next/server";
import { isSupabaseAdminConfigured } from "@/lib/supabase/admin";
import { isSupabaseServerConfigured } from "@/lib/supabase/server";
import { isR2Configured } from "@/lib/storage";
import { isResendConfigured } from "@/lib/email";

export async function GET() {
  const paystackSecret = process.env.PAYSTACK_SECRET_KEY;
  const paystackConfigured = Boolean(
    paystackSecret &&
      !paystackSecret.startsWith("your-") &&
      !paystackSecret.includes("xxxx")
  );

  const services = {
    supabaseAuth: isSupabaseServerConfigured() ? "configured" : "demo",
    supabaseAdminDb: isSupabaseAdminConfigured() ? "configured" : "demo",
    cloudflareR2: isR2Configured() ? "configured" : "demo",
    paystack: paystackConfigured ? "configured" : "demo",
    resendEmail: isResendConfigured() ? "configured" : "demo",
  };

  const readyCount = Object.values(services).filter((s) => s === "configured").length;

  return NextResponse.json({
    brand: "FrameYourPics",
    status: readyCount === 5 ? "production_ready" : "partial_or_demo",
    configuredCount: `${readyCount}/5`,
    services,
    timestamp: new Date().toISOString(),
  });
}
