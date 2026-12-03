"use client";

import Link from "next/link";
import { ArrowUpRight, AlertTriangle, Clock, TrendingUp, Wallet } from "lucide-react";
import { useStore } from "@/context/store-context";
import { formatNgn } from "@/lib/utils";

export default function AdminOverviewPage() {
  const { orders, supplierPayments, issues } = useStore();

  const totalGmv = orders.reduce((s, o) => s + o.total, 0);
  const totalCost = orders.reduce(
    (s, o) =>
      s + o.items.reduce((is, item) => is + item.costPriceSnapshot * item.quantity, 0),
    0
  );
  const grossMargin = orders.reduce((s, o) => s + o.subtotal, 0) - totalCost;
  const awaitingDispatch = orders.filter(
    (o) => o.fulfilmentStatus === "awaiting_dispatch"
  ).length;
  const owedToSuppliers = supplierPayments
    .filter((p) => p.status === "owed")
    .reduce((s, p) => s + p.amountNgn, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#232629]">
            Operations Overview
          </h1>
          <p className="mt-1 text-sm text-[#5C5852]">
            Real-time snapshot of FrameYourPics orders, margins, and artisan fulfilment.
          </p>
        </div>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#232629] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3A3E42]"
        >
          Open Order Inbox <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#DDD4C7] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E6962]">
            <span>Total GMV (Incl. VAT &amp; Delivery)</span>
            <TrendingUp className="h-4 w-4 text-[#8C735B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#232629]">{formatNgn(totalGmv)}</p>
          <p className="mt-1 text-xs text-emerald-700">{orders.length} orders recorded</p>
        </div>

        <div className="rounded-2xl border border-[#DDD4C7] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E6962]">
            <span>Estimated Gross Margin</span>
            <Wallet className="h-4 w-4 text-emerald-700" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#232629]">
            {formatNgn(grossMargin)}
          </p>
          <p className="mt-1 text-xs text-[#6E6962]">
            Vendor cost: {formatNgn(totalCost)}
          </p>
        </div>

        <div className="rounded-2xl border border-[#DDD4C7] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E6962]">
            <span>Awaiting Supplier Dispatch</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#232629]">{awaitingDispatch}</p>
          <p className="mt-1 text-xs text-amber-700">Target SLA: &lt; 2 hours</p>
        </div>

        <div className="rounded-2xl border border-[#DDD4C7] bg-white p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E6962]">
            <span>Suppliers Owed / Open Issues</span>
            <AlertTriangle className="h-4 w-4 text-[#8C735B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#232629]">
            {formatNgn(owedToSuppliers)}
          </p>
          <p className="mt-1 text-xs text-[#6E6962]">
            {issues.filter((i) => i.status === "open").length} open customer issues
          </p>
        </div>
      </div>

      {/* Recent Orders Quick Table */}
      <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
        <div className="flex items-center justify-between border-b border-[#EFEAE2] px-6 py-4">
          <h2 className="text-sm font-semibold text-[#232629]">Recent Orders</h2>
          <Link href="/admin/orders" className="text-xs font-medium text-[#8C735B] underline">
            Manage All
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFEAE2] text-[#5C5852]">
              <tr>
                <th className="px-6 py-3 font-semibold">Order</th>
                <th className="px-6 py-3 font-semibold">Customer</th>
                <th className="px-6 py-3 font-semibold">Assigned Workshop</th>
                <th className="px-6 py-3 font-semibold">Status</th>
                <th className="px-6 py-3 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE2]">
              {orders.slice(0, 5).map((o) => (
                <tr key={o.id} className="hover:bg-[#F9F7F3]">
                  <td className="px-6 py-3.5 font-semibold text-[#232629]">
                    #{o.orderNumber}
                  </td>
                  <td className="px-6 py-3.5 text-[#4A4D50]">{o.customerName}</td>
                  <td className="px-6 py-3.5 text-[#4A4D50]">
                    {o.supplierName || "Unassigned"}
                  </td>
                  <td className="px-6 py-3.5">
                    <span className="rounded-full bg-[#EFEAE2] px-2.5 py-1 text-[11px] font-medium capitalize text-[#232629]">
                      {o.status.replace(/_/g, " ")}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 text-right font-semibold text-[#232629]">
                    {formatNgn(o.total)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
