"use client";

import Link from "next/link";
import { useState } from "react";
import { Check, AlertCircle, RotateCcw, Package } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import type { OrderStatus } from "@/types";
import { cn, formatNgn } from "@/lib/utils";

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: "order_received", label: "Order Received" },
  { key: "confirmed", label: "Confirmed" },
  { key: "in_production", label: "In Production" },
  { key: "quality_check", label: "Quality Check" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

export default function MyOrdersPage() {
  const { orders, addIssue } = useStore();
  const [selectedId, setSelectedId] = useState(orders[0]?.id || "");
  const [issueOpen, setIssueOpen] = useState(false);
  const [issueReason, setIssueReason] = useState("Transit damage");
  const [issueDesc, setIssueDesc] = useState("");
  const [issueSent, setIssueSent] = useState(false);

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

        {!selected ? (
          <div className="mt-8 rounded-2xl border border-[#DDD4C7] bg-white p-12 text-center">
            <Package className="mx-auto h-10 w-10 text-[#8C735B]" />
            <p className="mt-3 text-sm font-medium text-[#232629]">
              You haven&apos;t placed any orders yet.
            </p>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left Order List (Mockup #7) */}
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
                    <h2 className="text-xl font-semibold text-[#232629]">
                      Order #{selected.orderNumber} • Custom Photo Frame
                    </h2>
                    <p className="mt-1 text-xs text-[#6E6962]">
                      Placed on{" "}
                      {new Date(selected.createdAt).toLocaleDateString("en-NG", {
                        dateStyle: "medium",
                      })}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Link
                      href="/studio"
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#232629] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3A3E42]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" /> Reorder
                    </Link>
                    <button
                      type="button"
                      onClick={() => setIssueOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD4C7] bg-[#F9F7F3] px-4 py-2 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
                    >
                      <AlertCircle className="h-3.5 w-3.5" /> Report an Issue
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
                              current
                                ? "font-bold text-[#232629]"
                                : "text-[#5C5852]"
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
                          {new Date(ev.createdAt).toLocaleString("en-NG", {
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                          :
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
                        <div
                          className="h-14 w-12 shrink-0 bg-white"
                          style={{ border: `5px solid ${item.frameColorHex}` }}
                        />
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

        {/* Report an Issue Modal (48-Hour Guarantee) */}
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
      </main>

      <Footer />
    </div>
  );
}
