"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, AlertCircle, RotateCcw, Package, Star, ExternalLink, Lock } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import type { OrderStatus } from "@/types";
import { cn, formatLagosDate, formatLagosDateTime, formatNgn } from "@/lib/utils";

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: "order_received", label: "Order Received" },
  { key: "confirmed", label: "Confirmed" },
  { key: "in_production", label: "In Production" },
  { key: "quality_check", label: "Quality Check" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

export default function MyOrdersPage() {
  const { user, orders, products, addIssue, addReview } = useStore();
  const [mounted, setMounted] = useState(false);
  const [selectedId, setSelectedId] = useState(orders[0]?.id || "");

  useEffect(() => {
    setMounted(true);
  }, []);

  // Issue Modal
  const [issueOpen, setIssueOpen] = useState(false);
  const [issueReason, setIssueReason] = useState("Transit damage");
  const [issueDesc, setIssueDesc] = useState("");
  const [issueSent, setIssueSent] = useState(false);

  // Verified Review Modal
  const [reviewOpen, setReviewOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewSent, setReviewSent] = useState(false);

  const selected = orders.find((o) => o.id === selectedId) || orders[0];
  const currentStepIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.key === selected?.status)
  );

  function submitIssue(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    addIssue({
      id: `iss-${Date.now()}`,
      orderNumber: selected.orderNumber,
      customerName: selected.customerName,
      supplierName: selected.supplierName || "Partner Workshop",
      reason: issueReason,
      description: issueDesc,
      status: "open",
      refundAmountNgn: 0,
      createdAt: new Date().toISOString(),
    });
    setIssueSent(true);
    setIssueDesc("");
    setTimeout(() => {
      setIssueOpen(false);
      setIssueSent(false);
    }, 1500);
  }

  function submitReview(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const item = selected.items[0];
    const matchedProd =
      products.find(
        (p) => p.slug === item?.productSlug || item?.productName.includes(p.name)
      ) || products[0];

    addReview({
      id: `rev-${Date.now()}`,
      productId: matchedProd.id,
      orderNumber: selected.orderNumber,
      reviewerName: selected.customerName,
      rating,
      comment: reviewComment,
      dateLabel: new Date().toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      }),
      isVerified: true,
    });
    setReviewSent(true);
    setReviewComment("");
    setTimeout(() => {
      setReviewOpen(false);
      setReviewSent(false);
    }, 1500);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-serif text-3xl font-semibold text-[#232629] sm:text-4xl">
            My Orders
          </h1>
          <Link
            href="/account/library"
            className="rounded-full border border-[#DDD4C7] bg-white px-4 py-2 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
          >
            Saved Photo Library &amp; Settings
          </Link>
        </div>

        {!mounted ? (
          <div className="mt-8 rounded-2xl border border-[#DDD4C7] bg-white p-12 text-center text-xs text-[#6E6962]">
            Loading your orders...
          </div>
        ) : !user ? (
          <div className="mt-8 rounded-3xl border border-[#DDD4C7] bg-white p-12 text-center">
            <Lock className="mx-auto h-9 w-9 text-[#8C735B]" />
            <h2 className="mt-4 font-serif text-2xl font-semibold text-[#232629]">
              Sign in to track your orders
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#5C5852]">
              View live 6-step framing progress, download digital receipts, reorder past frames, or submit a 48-hour remake request.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/auth/login"
                className="rounded-full bg-[#232629] px-7 py-3 text-xs font-semibold text-white hover:bg-[#3A3E42]"
              >
                Sign In
              </Link>
              <Link
                href="/auth/signup"
                className="rounded-full border border-[#DDD4C7] bg-[#F9F7F3] px-7 py-3 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : !selected ? (
          <div className="mt-8 rounded-2xl border border-[#DDD4C7] bg-white p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-[#8C735B]" />
            <p className="mt-3 text-sm font-medium text-[#232629]">
              You haven&apos;t placed any orders yet.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Order List */}
            <div className="space-y-3 lg:col-span-4">
              {orders.map((order) => {
                const active = order.id === selected.id;
                return (
                  <button
                    key={order.id}
                    type="button"
                    onClick={() => setSelectedId(order.id)}
                    className={cn(
                      "w-full rounded-2xl border p-4 text-left transition",
                      active
                        ? "border-[#8C735B] bg-white shadow-sm ring-1 ring-[#8C735B]"
                        : "border-[#DDD4C7] bg-white/70 hover:bg-white"
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#232629]">
                        #{order.orderNumber}
                      </span>
                      <span className="text-sm font-bold text-[#232629]">
                        {formatNgn(order.total)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[#6E6962]">
                      Est. Delivery: {order.estimatedDelivery}
                    </p>
                    <p className="mt-1 truncate text-xs text-[#5C5852]">
                      {order.items[0]?.productName} ({order.items[0]?.sizeLabel})
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Right Detail & 6-Step Tracker */}
            <div className="space-y-6 lg:col-span-8">
              <div className="rounded-3xl border border-[#DDD4C7] bg-white p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-xl font-semibold text-[#232629]">
                        Order #{selected.orderNumber}
                      </h2>
                      <Link
                        href={`/account/orders/${selected.orderNumber}`}
                        className="inline-flex items-center gap-1 text-xs text-[#8C735B] hover:underline"
                      >
                        Direct Link <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                    <p className="mt-1 text-xs text-[#6E6962]">
                      Placed on {formatLagosDate(selected.createdAt)}
                      {selected.courier ? ` • Courier: ${selected.courier}` : ""}
                      {selected.trackingRef ? ` (${selected.trackingRef})` : ""}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Link
                      href={`/studio?frame=${selected.items[0]?.productSlug || ""}`}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#232629] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3A3E42]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Reorder
                    </Link>
                    <button
                      type="button"
                      onClick={() => setReviewOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#8C735B] bg-[#EFEAE2] px-4 py-2 text-xs font-semibold text-[#232629] hover:bg-[#E2D9CC]"
                    >
                      <Star className="h-3.5 w-3.5 text-amber-600" /> Leave Review
                    </button>
                    <button
                      type="button"
                      onClick={() => setIssueOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD4C7] bg-[#F9F7F3] px-4 py-2 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
                    >
                      <AlertCircle className="h-3.5 w-3.5" /> Report Issue
                    </button>
                  </div>
                </div>

                {/* 6-Step Progress Timeline */}
                <div className="mt-6 rounded-2xl bg-[#EFEAE2] p-5">
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
                    {STEPS.map((step, idx) => {
                      const done = idx <= currentStepIndex;
                      const current = idx === currentStepIndex;
                      return (
                        <div key={step.key} className="flex flex-col items-center text-center">
                          <div
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold transition",
                              done
                                ? "border-[#232629] bg-[#232629] text-white"
                                : "border-[#C4B9A7] bg-[#F9F7F3] text-[#8C847B]",
                              current && "ring-4 ring-[#8C735B]/30"
                            )}
                          >
                            {done ? <Check className="h-4 w-4" /> : idx + 1}
                          </div>
                          <span
                            className={cn(
                              "mt-2 text-[11px] leading-tight",
                              current ? "font-bold text-[#232629]" : "text-[#5C5852]"
                            )}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Activity Log */}
                  <div className="mt-5 space-y-2 border-t border-[#DDD4C7] pt-4 text-xs text-[#4A4D50]">
                    {selected.events.map((ev) => (
                      <div key={ev.id} className="flex items-baseline gap-2">
                        <span className="font-semibold text-[#232629]">
                          {formatLagosDateTime(ev.createdAt)}:
                        </span>
                        <span>{ev.title}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Items & Delivery Summary */}
                <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#EFEAE2] bg-[#F9F7F3] p-4">
                    <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C735B]">
                      What You Ordered
                    </h3>
                    {selected.items.map((item) => (
                      <div key={item.id} className="mt-3 flex gap-3">
                        {item.previewUrl || item.frameImageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.previewUrl || item.frameImageUrl}
                            alt={item.productName}
                            className="h-16 w-14 shrink-0 rounded-md bg-white object-contain p-1"
                          />
                        ) : (
                          <div
                            className="h-14 w-12 shrink-0 bg-white"
                            style={{ border: `5px solid ${item.frameColorHex}` }}
                          />
                        )}
                        <div className="text-xs">
                          <p className="font-semibold text-[#232629]">
                            {item.productName}
                          </p>
                          <p className="text-[#5C5852]">
                            {item.sizeLabel} ({item.dimensionsMm}) • Qty {item.quantity}
                          </p>
                          <p className="text-[#5C5852]">
                            {item.matLabel} • {item.glassLabel}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-[#EFEAE2] bg-[#F9F7F3] p-4 text-xs">
                    <h3 className="font-semibold uppercase tracking-wider text-[#8C735B]">
                      Summary &amp; Delivery
                    </h3>
                    <p className="mt-2 font-medium text-[#232629]">
                      {selected.address.line1}
                    </p>
                    <p className="text-[#5C5852]">
                      {selected.address.lgaArea}, {selected.address.state}
                    </p>
                    <div className="mt-3 space-y-1 border-t border-[#DDD4C7] pt-2">
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>{formatNgn(selected.subtotal)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Delivery</span>
                        <span>{formatNgn(selected.deliveryFee)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>VAT ({selected.vatRateSnapshot}%)</span>
                        <span>{formatNgn(selected.vatAmount)}</span>
                      </div>
                      <div className="flex justify-between font-bold text-[#232629]">
                        <span>Total Paid</span>
                        <span>{formatNgn(selected.total)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Report an Issue Modal */}
        {issueOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <h3 className="font-serif text-2xl font-semibold text-[#232629]">
                Report an Issue (#{selected?.orderNumber})
              </h3>
              <p className="mt-1 text-xs text-[#5C5852]">
                Covered by our 48-hour damage &amp; defect remake guarantee.
              </p>

              {issueSent ? (
                <p className="mt-6 rounded-xl bg-emerald-50 p-4 text-center text-sm font-medium text-emerald-800">
                  Issue logged! Our Lagos Ops team will respond via WhatsApp shortly.
                </p>
              ) : (
                <form onSubmit={submitIssue} className="mt-4 space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-[#4A4D50]">
                      Issue Reason
                    </label>
                    <select
                      value={issueReason}
                      onChange={(e) => setIssueReason(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-sm"
                    >
                      <option>Transit damage</option>
                      <option>Wrong size or frame finish</option>
                      <option>Print quality defect</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A4D50]">
                      Details
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={issueDesc}
                      onChange={(e) => setIssueDesc(e.target.value)}
                      placeholder="Describe the damage or issue..."
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setIssueOpen(false)}
                      className="rounded-full border border-[#DDD4C7] px-4 py-2 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-full bg-[#232629] px-5 py-2 text-xs font-semibold text-white"
                    >
                      Submit Claim
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}

        {/* Post-Delivery Verified Review Modal */}
        {reviewOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <h3 className="font-serif text-2xl font-semibold text-[#232629]">
                Leave a Verified Review
              </h3>
              <p className="mt-1 text-xs text-[#5C5852]">
                Share your experience with{" "}
                <strong>{selected?.items[0]?.productName}</strong>.
              </p>

              {reviewSent ? (
                <p className="mt-6 rounded-xl bg-emerald-50 p-4 text-center text-sm font-medium text-emerald-800">
                  Thank you! Your verified buyer review is now live.
                </p>
              ) : (
                <form onSubmit={submitReview} className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#4A4D50]">
                      Rating
                    </label>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className="p-1 text-amber-500"
                        >
                          <Star
                            className={cn(
                              "h-6 w-6",
                              star <= rating ? "fill-current" : "text-[#CFC5B6]"
                            )}
                          />
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A4D50]">
                      Your Review
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="How does the handcrafted frame look in your space?"
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setReviewOpen(false)}
                      className="rounded-full border border-[#DDD4C7] px-4 py-2 text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-full bg-[#232629] px-5 py-2 text-xs font-semibold text-white"
                    >
                      Publish Verified Review
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
