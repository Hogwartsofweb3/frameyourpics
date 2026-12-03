"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { CheckCircle2, Printer, Truck } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { formatNgn } from "@/lib/utils";

export default function OrderConfirmationPage() {
  const params = useParams<{ orderId: string }>();
  const { orders } = useStore();

  const order =
    orders.find((o) => o.orderNumber === params.orderId || o.id === params.orderId) ||
    orders[0];

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-[#DDD4C7] bg-white p-6 shadow-sm sm:p-10">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="h-9 w-9 text-emerald-700" />
            <div>
              <h1 className="font-serif text-3xl font-semibold text-[#232629]">
                Thank you for your order, {order.customerName}!
              </h1>
              <p className="text-sm text-[#5C5852]">
                We&apos;ve received order{" "}
                <span className="font-semibold text-[#232629]">#{order.orderNumber}</span>. A
                digital receipt has been sent to {order.customerEmail}.
              </p>
            </div>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <h2 className="text-sm font-semibold text-[#232629]">Your Order Summary</h2>
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-4 rounded-2xl border border-[#EFEAE2] bg-[#F9F7F3] p-4"
                >
                  <div className="flex items-center gap-4">
                    <div
                      className="h-16 w-14 shrink-0 bg-[#F5F1E8] shadow-sm"
                      style={{ border: `5px solid ${item.frameColorHex}` }}
                    />
                    <div>
                      <p className="text-sm font-semibold text-[#232629]">
                        {item.productName}
                      </p>
                      <p className="text-xs text-[#5C5852]">
                        Size: {item.sizeLabel} ({item.dimensionsMm}) • Qty {item.quantity}
                      </p>
                      <p className="text-xs text-[#5C5852]">
                        Mat: {item.matLabel} • Glass: {item.glassLabel}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm font-bold text-[#232629]">
                    {formatNgn(item.sellingPrice * item.quantity)}
                  </p>
                </div>
              ))}

              <div className="flex items-start gap-3 rounded-2xl border border-[#DDD4C7] bg-[#EFEAE2] p-4 text-xs text-[#4A4D50]">
                <Truck className="mt-0.5 h-5 w-5 shrink-0 text-[#8C735B]" />
                <div>
                  <p className="font-semibold text-[#232629]">
                    Artisan Production &amp; Delivery
                  </p>
                  <p className="mt-0.5">
                    Estimated Delivery: {order.estimatedDelivery}
                  </p>
                  <p className="mt-0.5">
                    Delivering to: {order.address.line1}, {order.address.lgaArea},{" "}
                    {order.address.state}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 lg:col-span-5">
              <div className="rounded-2xl border border-[#DDD4C7] bg-[#EFEAE2] p-6">
                <h2 className="text-sm font-semibold text-[#232629]">
                  Summary &amp; Receipt
                </h2>
                <p className="mt-0.5 text-xs text-emerald-700 font-medium">
                  Paid via Paystack
                </p>
                <div className="mt-4 space-y-2 text-xs text-[#4A4D50]">
                  <div className="flex justify-between">
                    <span>Frame &amp; Printing</span>
                    <span>{formatNgn(order.subtotal)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivery</span>
                    <span>
                      {order.deliveryFee === 0 ? "Free" : formatNgn(order.deliveryFee)}
                    </span>
                  </div>
                  {order.vatAmount > 0 && (
                    <div className="flex justify-between">
                      <span>VAT ({order.vatRateSnapshot}%)</span>
                      <span>{formatNgn(order.vatAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-[#CFC5B6] pt-2.5 text-sm font-bold text-[#232629]">
                    <span>Total Paid</span>
                    <span>{formatNgn(order.total)}</span>
                  </div>
                </div>

                <div className="mt-6 space-y-2.5">
                  <Link
                    href="/account/orders"
                    className="block w-full rounded-full bg-[#232629] py-3 text-center text-xs font-semibold text-white hover:bg-[#3A3E42]"
                  >
                    View Order Tracking
                  </Link>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-[#232629] bg-white py-2.5 text-xs font-semibold text-[#232629] hover:bg-[#F9F7F3]"
                  >
                    <Printer className="h-3.5 w-3.5" /> Print Receipt
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
