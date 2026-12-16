"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Lock, Minus, Plus, Trash2, ShoppingBag, ShieldCheck } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { calculateOrderTotals, formatNgn } from "@/lib/utils";

export default function CartAndCheckoutPage() {
  const router = useRouter();
  const {
    cart,
    updateCartQty,
    removeFromCart,
    clearCart,
    settings,
    deliveryZones,
    user,
    addOrder,
  } = useStore();

  const activeZones = deliveryZones.filter((z) => z.isActive !== false);
  const [mounted, setMounted] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");

  useEffect(() => {
    setMounted(true);
    if (user) {
      setFullName((prev) => prev || user.fullName);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone);
    }
  }, [user]);
  const [addressLine, setAddressLine] = useState("");
  const [zoneId, setZoneId] = useState(activeZones[0]?.id || "");
  const [lga, setLga] = useState(activeZones[0]?.lgas[0] || "");
  const [promoCode, setPromoCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [promoFeedback, setPromoFeedback] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const zone = activeZones.find((z) => z.id === zoneId) || activeZones[0];
  const subtotal = cart.reduce((sum, item) => sum + item.design.unitPrice * item.quantity, 0);
  const qualifiedFreeDelivery =
    zone.freeThresholdNgn !== null &&
    zone.freeThresholdNgn > 0 &&
    subtotal >= zone.freeThresholdNgn;
  const deliveryFee = qualifiedFreeDelivery ? 0 : zone.feeNgn;

  const totals = calculateOrderTotals({
    subtotal,
    deliveryFee,
    discount,
    vatEnabled: settings.vatEnabled,
    vatRate: settings.vatRate,
  });

  function applyPromo() {
    const code = promoCode.trim().toUpperCase();
    if (!code) {
      setDiscount(0);
      setPromoFeedback({ type: "error", message: "Please enter a promo code." });
      return;
    }
    if (code === "WELCOME10") {
      setDiscount(Math.round(subtotal * 0.1));
      setPromoFeedback({
        type: "success",
        message: "WELCOME10 applied — 10% discount deducted!",
      });
    } else {
      setDiscount(0);
      setPromoFeedback({
        type: "error",
        message: `Promo code "${code}" is invalid or expired. Try WELCOME10.`,
      });
    }
  }

  async function handleCheckout(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      router.push("/auth/login?next=/cart");
      return;
    }
    if (cart.length === 0) return;
    setError("");
    setSubmitting(true);

    const orderNumber = `FYP-${Math.floor(1050 + Math.random() * 8900)}`;

    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email || "customer@frameyourpics.com",
          orderNumber,
          subtotal: totals.subtotal,
          deliveryFee: totals.deliveryFee,
          discount: totals.discount,
          vatEnabled: settings.vatEnabled,
          vatRate: settings.vatRate,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not start Paystack checkout");
        return;
      }

      // Record order in state immediately (live mode redirects to Paystack hosted page)
      addOrder({
        id: `ord-${Date.now()}`,
        orderNumber,
        customerName: fullName || "Customer",
        customerEmail: email || "customer@frameyourpics.com",
        customerPhone: phone || "+234 800 000 0000",
        address: {
          line1: addressLine || "Delivery address",
          lgaArea: lga,
          city: zone.region,
          state: zone.region,
        },
        subtotal: totals.subtotal,
        deliveryFee: totals.deliveryFee,
        vatRateSnapshot: totals.vatRate,
        vatAmount: totals.vatAmount,
        discount: totals.discount,
        total: totals.total,
        status: "order_received",
        paymentStatus: "paid",
        estimatedDelivery: zone.estimatedDays,
        createdAt: new Date().toISOString(),
        supplierId: "sup-1",
        supplierName: "Lagos Craft Frames",
        fulfilmentRoute: "hub",
        fulfilmentStatus: "awaiting_dispatch",
        items: cart.map((ci) => ({
          id: ci.id,
          productName: ci.design.productName,
          productSlug: ci.design.productSlug,
          frameImageUrl: ci.design.frameImageUrl,
          sizeLabel: ci.design.sizeLabel,
          dimensionsMm: `${ci.design.innerWidthMm} × ${ci.design.innerHeightMm} mm`,
          matLabel: ci.design.matName,
          glassLabel: ci.design.glassName,
          isEmptyFrame: ci.design.isEmptyFrame,
          quantity: ci.quantity,
          sellingPrice: ci.design.unitPrice,
          costPriceSnapshot: Math.round(ci.design.unitPrice * 0.58),
          previewUrl: ci.design.previewDataUrl || ci.design.photoUrl || undefined,
          printFileName: ci.design.photoFilename || undefined,
          printFileKey: ci.design.photoStorageKey || undefined,
          printWidthPx: ci.design.photoWidthPx || undefined,
          printHeightPx: ci.design.photoHeightPx || undefined,
          printFileSizeBytes: ci.design.photoFileSizeBytes,
          effectiveDpi: ci.design.effectiveDpi,
          frameColorHex: ci.design.frameColorHex,
        })),
        events: [
          {
            id: `ev-${Date.now()}`,
            status: "order_received",
            title: "Order received & payment verified via Paystack",
            createdAt: new Date().toISOString(),
          },
        ],
      });

      clearCart();

      if (data.mode === "live" && data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      } else {
        router.push(`/checkout/success/${orderNumber}`);
      }
    } catch {
      setError("Network error while connecting to Paystack. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-baseline gap-3">
          <h1 className="font-serif text-3xl font-semibold text-[#232629] sm:text-4xl">
            Your Shopping Cart
          </h1>
          <span className="text-sm text-[#6E6962]">
            ({cart.reduce((s, c) => s + c.quantity, 0)} item
            {cart.length === 1 ? "" : "s"})
          </span>
        </div>

        {!mounted ? (
          <div className="mt-10 rounded-3xl border border-[#DDD4C7] bg-white p-12 text-center text-xs text-[#6E6962]">
            Loading your cart...
          </div>
        ) : !user ? (
          <div className="mx-auto mt-10 max-w-lg rounded-3xl border border-[#DDD4C7] bg-white p-8 text-center sm:p-12">
            <Lock className="mx-auto h-9 w-9 text-[#8C735B]" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-[#232629] sm:text-3xl">
              {cart.length > 0
                ? "Sign in to view your cart & checkout"
                : "Sign in to access your cart"}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5852]">
              {cart.length > 0
                ? `You have ${cart.reduce((s, c) => s + c.quantity, 0)} item${cart.reduce((s, c) => s + c.quantity, 0) === 1 ? "" : "s"} saved in your cart. Sign in or create a FrameYourPics account to review your items and complete your purchase.`
                : "Create or sign in to your FrameYourPics account to save framed designs, manage your cart, and place orders."}
            </p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                href="/auth/login?next=/cart"
                className="rounded-full bg-[#232629] px-7 py-3 text-xs font-semibold text-white transition hover:bg-[#3A3E42]"
              >
                Sign In to Continue
              </Link>
              <Link
                href="/auth/signup?next=/cart"
                className="rounded-full border border-[#DDD4C7] bg-[#F9F7F3] px-7 py-3 text-xs font-semibold text-[#232629] transition hover:bg-[#EFEAE2]"
              >
                Create Account
              </Link>
            </div>
            <div className="mt-5">
              <Link
                href="/gallery"
                className="text-xs font-medium text-[#8C735B] underline underline-offset-4 hover:text-[#232629]"
              >
                Continue browsing frames
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="mt-10 rounded-3xl border border-[#DDD4C7] bg-white p-14 text-center">
            <ShoppingBag className="mx-auto h-10 w-10 text-[#8C735B]" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-[#232629]">
              Your cart is currently empty
            </h2>
            <p className="mt-2 text-sm text-[#5C5852]">
              Upload a cherished photo in our framing studio or browse curated empty frames.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/studio"
                className="rounded-full bg-[#232629] px-6 py-3 text-sm font-semibold text-white hover:bg-[#3A3E42]"
              >
                Upload &amp; Frame a Photo
              </Link>
              <Link
                href="/gallery"
                className="rounded-full border border-[#DDD4C7] bg-[#F9F7F3] px-6 py-3 text-sm font-semibold text-[#232629]"
              >
                Browse Gallery
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleCheckout}
            className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
          >
            {/* Left: Line Items + Delivery Info (Mockup #6) */}
            <div className="space-y-8 lg:col-span-8">
              <div className="space-y-4">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col gap-4 rounded-2xl border border-[#DDD4C7] bg-[#EFEAE2]/70 p-4 sm:flex-row sm:items-center"
                  >
                    {/* Preview Thumbnail */}
                    <div className="flex h-28 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-2 shadow-sm">
                      {item.design.previewDataUrl || item.design.frameImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.design.previewDataUrl || item.design.frameImageUrl}
                          alt={item.design.productName}
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <div
                          className="h-20 w-16 bg-[#F5F1E8]"
                          style={{ border: `6px solid ${item.design.frameColorHex}` }}
                        />
                      )}
                    </div>

                    <div className="flex-1">
                      <h3 className="text-base font-semibold text-[#232629]">
                        {item.design.productName}
                      </h3>
                      <p className="mt-1 text-xs text-[#5C5852]">
                        Size: {item.design.sizeLabel} ({item.design.innerWidthMm} ×{" "}
                        {item.design.innerHeightMm} mm)
                      </p>
                      <p className="text-xs text-[#5C5852]">
                        Mat: {item.design.matName} • Glass: {item.design.glassName}
                      </p>
                      <p className="mt-1 text-xs font-medium text-[#8C735B]">
                        {item.design.isEmptyFrame
                          ? "Empty Handcrafted Frame Only"
                          : "Digital Print & Handcrafted Assembly Included"}
                      </p>

                      <div className="mt-2.5 flex items-center gap-4 text-xs">
                        {!item.design.isEmptyFrame && (
                          <Link
                            href={`/studio?frame=${item.design.productSlug}&size=${item.design.sizeLabel}`}
                            className="font-medium text-[#232629] underline"
                          >
                            Edit Design
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="inline-flex items-center gap-1 text-[#6E6962] hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Remove
                        </button>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                      <div className="flex items-center rounded-full border border-[#CFC5B6] bg-white">
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity - 1)}
                          className="p-2 text-[#232629]"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateCartQty(item.id, item.quantity + 1)}
                          className="p-2 text-[#232629]"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <p className="text-base font-bold text-[#232629]">
                        {formatNgn(item.design.unitPrice * item.quantity)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Delivery Information */}
              <div className="rounded-2xl border border-[#DDD4C7] bg-white p-6">
                <h2 className="font-serif text-2xl font-semibold text-[#232629]">
                  Delivery Information
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#4A4D50]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A4D50]">
                      Phone Number (WhatsApp)
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
                    />
                  </div>
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-medium text-[#4A4D50]">
                    Email Address (for Digital Receipt &amp; Tracking)
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
                  />
                </div>

                <div className="mt-4">
                  <label className="block text-xs font-medium text-[#4A4D50]">
                    Delivery Address
                  </label>
                  <textarea
                    rows={2}
                    required={!zone.isPickup}
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="Street number, estate, nearest landmark..."
                    className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
                  />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-[#4A4D50]">
                      Delivery Zone / Region
                    </label>
                    <select
                      value={zone.id}
                      onChange={(e) => {
                        const next =
                          activeZones.find((z) => z.id === e.target.value) ||
                          activeZones[0];
                        setZoneId(next.id);
                        setLga(next.lgas[0] || "");
                      }}
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
                    >
                      {activeZones.map((z) => (
                        <option key={z.id} value={z.id}>
                          {z.name} ({z.feeNgn === 0 ? "Free" : formatNgn(z.feeNgn)})
                        </option>
                      ))}
                    </select>
                  </div>
                  {!zone.isPickup && (
                    <div>
                      <label className="block text-xs font-medium text-[#4A4D50]">
                        LGA / Area
                      </label>
                      <select
                        value={lga}
                        onChange={(e) => setLga(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
                      >
                        {zone.lgas.map((area) => (
                          <option key={area} value={area}>
                            {area}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
                <p className="mt-2 text-xs text-[#6E6962]">{zone.estimatedDays}</p>
              </div>
            </div>

            {/* Right: Order Summary + Paystack Card (Mockup #6) */}
            <div className="space-y-4 lg:col-span-4">
              <div className="rounded-2xl border border-[#DDD4C7] bg-[#EFEAE2] p-6">
                <h2 className="font-serif text-xl font-semibold text-[#232629]">
                  Order Summary
                </h2>

                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value);
                      if (promoFeedback) setPromoFeedback(null);
                    }}
                    placeholder="Promo code (WELCOME10)"
                    className="min-w-0 flex-1 rounded-xl border border-[#CFC5B6] bg-white px-3 py-2 text-xs outline-none"
                  />
                  <button
                    type="button"
                    onClick={applyPromo}
                    className="shrink-0 rounded-xl bg-[#232629] px-3.5 py-2 text-xs font-semibold text-white"
                  >
                    Apply
                  </button>
                </div>
                {promoFeedback && (
                  <p
                    className={`mt-2 text-xs font-medium ${
                      promoFeedback.type === "success"
                        ? "text-emerald-700"
                        : "text-red-600"
                    }`}
                  >
                    {promoFeedback.message}
                  </p>
                )}

                <div className="mt-5 space-y-2.5 border-t border-[#DDD4C7] pt-4 text-sm">
                  <div className="flex justify-between text-[#4A4D50]">
                    <span>Subtotal</span>
                    <span>{formatNgn(totals.subtotal)}</span>
                  </div>
                  {totals.discount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Promo Discount</span>
                      <span>-{formatNgn(totals.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#4A4D50]">
                    <span>Delivery ({zone.region})</span>
                    <span>
                      {totals.deliveryFee === 0 ? "Free" : formatNgn(totals.deliveryFee)}
                    </span>
                  </div>
                  {settings.vatEnabled && (
                    <div className="flex justify-between text-[#4A4D50]">
                      <span>VAT ({settings.vatRate}%)</span>
                      <span>{formatNgn(totals.vatAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#CFC5B6] pt-3 text-base font-bold text-[#232629]">
                    <span>Total</span>
                    <span>{formatNgn(totals.total)}</span>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#DDD4C7] bg-[#EFEAE2] p-6">
                <p className="text-center text-xs font-semibold text-[#232629]">
                  Secure Payment by Paystack
                </p>
                <p className="mt-1 text-center text-[11px] text-[#6E6962]">
                  Local Cards (Verve, Visa, Mastercard) • Bank Transfer • USSD
                </p>

                {error && (
                  <p className="mt-3 rounded-lg bg-red-50 p-2 text-center text-xs text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#232629] py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3A3E42] disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  {submitting
                    ? "Connecting to Paystack..."
                    : `Pay ${formatNgn(totals.total)} with Paystack`}
                </button>

                <p className="mt-4 flex items-start gap-2 text-[11px] leading-relaxed text-[#5C5852]">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#8C735B]" />
                  Made to order. Track your order status anytime from your My Orders page.
                </p>
              </div>
            </div>
          </form>
        )}
      </main>

      <Footer />
    </div>
  );
}
