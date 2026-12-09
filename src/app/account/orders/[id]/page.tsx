"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Check, Truck } from "lucide-react";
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

export default function OrderDetailDeepLinkPage() {
  const params = useParams<{ id: string }>();
  const { orders } = useStore();

  const order =
    orders.find((o) => o.orderNumber === params.id || o.id === params.id) || orders[0];
  const currentStepIndex = Math.max(
    0,
    STEPS.findIndex((s) => s.key === order?.status)
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/account/orders"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C5852] hover:text-[#232629]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to All Orders
        </Link>

        <div className="mt-5 rounded-3xl border border-[#DDD4C7] bg-white p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-serif text-3xl font-semibold text-[#232629]">
                Live Tracking • #{order.orderNumber}
              </h1>
              <p className="mt-1 text-xs text-[#6E6962]">
                Estimated Delivery: {order.estimatedDelivery}
                {order.courier ? ` • Courier: ${order.courier}` : ""}
                {order.trackingRef ? ` • Tracking: ${order.trackingRef}` : ""}
              </p>
            </div>
            <span className="rounded-full bg-[#EFEAE2] px-3.5 py-1 text-xs font-semibold capitalize text-[#232629]">
              {order.status.replace(/_/g, " ")}
            </span>
          </div>

          <div className="mt-6 rounded-2xl bg-[#EFEAE2] p-5">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-6">
              {STEPS.map((step, idx) => {
                const done = idx <= currentStepIndex;
                const current = idx === currentStepIndex;
                return (
                  <div key={step.key} className="flex flex-col items-center text-center">
                    <div
                      className={cn(
                        "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-bold",
                        done
                          ? "border-[#232629] bg-[#232629] text-white"
                          : "border-[#C4B9A7] bg-[#F9F7F3] text-[#8C847B]",
                        current && "ring-4 ring-[#8C735B]/30"
                      )}
                    >
                      {done ? <Check className="h-4 w-4" /> : idx + 1}
                    </div>
                    <span className="mt-2 text-[11px] font-medium text-[#232629]">
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 space-y-2 border-t border-[#DDD4C7] pt-4 text-xs text-[#4A4D50]">
              {order.events.map((ev) => (
                <div key={ev.id}>
                  <strong className="text-[#232629]">
                    {new Date(ev.createdAt).toLocaleString("en-NG", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                    :
                  </strong>{" "}
                  {ev.title}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#EFEAE2] bg-[#F9F7F3] p-4 text-xs">
              <p className="font-semibold uppercase tracking-wider text-[#8C735B]">
                Items
              </p>
              {order.items.map((item) => (
                <div key={item.id} className="mt-2 flex items-center justify-between">
                  <span>
                    {item.quantity}× {item.productName} ({item.sizeLabel})
                  </span>
                  <span className="font-semibold">
                    {formatNgn(item.sellingPrice * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-[#EFEAE2] bg-[#F9F7F3] p-4 text-xs">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#8C735B]" />
              <div>
                <p className="font-semibold text-[#232629]">Delivery Destination</p>
                <p className="mt-0.5 text-[#5C5852]">
                  {order.address.line1}, {order.address.lgaArea}, {order.address.state}
                </p>
                <p className="mt-1 font-bold text-[#232629]">
                  Total Paid: {formatNgn(order.total)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
