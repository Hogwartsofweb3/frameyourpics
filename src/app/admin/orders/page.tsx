"use client";

import { useState } from "react";
import {
  Download,
  FileText,
  MessageCircle,
  Search,
  CheckCircle2,
  X,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import type { OrderStatus } from "@/types";
import { buildSupplierWhatsAppUrl, cn, formatNgn } from "@/lib/utils";

const STATUS_BADGE: Record<string, string> = {
  order_received: "bg-blue-50 text-blue-700",
  confirmed: "bg-emerald-50 text-emerald-700",
  in_production: "bg-amber-50 text-amber-800",
  quality_check: "bg-purple-50 text-purple-700",
  out_for_delivery: "bg-sky-50 text-sky-700",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-red-50 text-red-700",
  refunded: "bg-red-50 text-red-700",
};

export default function AdminOrdersPage() {
  const {
    orders,
    suppliers,
    updateOrderStatus,
    assignOrderSupplier,
    markOrderDispatched,
  } = useStore();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    orders[0]?.id || null
  );
  const [expectedDate, setExpectedDate] = useState("2026-12-08");
  const [notes, setNotes] = useState("");
  const [dispatchedBanner, setDispatchedBanner] = useState(false);

  const filtered = orders.filter((o) => {
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (
      query &&
      !o.orderNumber.toLowerCase().includes(query.toLowerCase()) &&
      !o.customerName.toLowerCase().includes(query.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const selected = orders.find((o) => o.id === selectedOrderId) || null;
  const assignedSupplier =
    suppliers.find((s) => s.id === selected?.supplierId) || suppliers[0];

  function exportCsv() {
    const headers = ["OrderNumber", "Customer", "Status", "Supplier", "Subtotal", "VAT", "Total"];
    const rows = filtered.map((o) => [
      o.orderNumber,
      o.customerName,
      o.status,
      o.supplierName || "",
      o.subtotal,
      o.vatAmount,
      o.total,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "frameyourpics-orders.csv";
    a.click();
  }

  function handleDispatchWhatsApp() {
    if (!selected || !assignedSupplier) return;
    markOrderDispatched(selected.id, expectedDate, notes);
    setDispatchedBanner(true);
    setTimeout(() => setDispatchedBanner(false), 3000);

    const item = selected.items[0];
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const waUrl = buildSupplierWhatsAppUrl({
      supplierWhatsapp: assignedSupplier.whatsapp,
      supplierName: assignedSupplier.name,
      orderNumber: selected.orderNumber,
      neededBy: expectedDate,
      frameName: item?.productName || "Custom Frame",
      sizeLabel: item?.sizeLabel || "A3",
      quantity: item?.quantity || 1,
      matLabel: item?.matLabel || "None",
      glassLabel: item?.glassLabel || "Standard Clear",
      printFileUrl: `${origin}/api/orders/${selected.id}/order-sheet?orderNumber=${selected.orderNumber}`,
      previewUrl: `${origin}/admin/orders`,
      deliveryInstructions:
        selected.fulfilmentRoute === "hub"
          ? "Deliver to FrameYourPics Lekki Hub (12 Bishop St, Lekki Phase 1)"
          : `${selected.address.line1}, ${selected.address.state}`,
    });

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-semibold text-[#232629]">
          Order Inbox
        </h1>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6962]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search order # or customer..."
              className="rounded-full border border-[#DDD4C7] bg-white py-2 pl-9 pr-4 text-xs outline-none focus:border-[#232629]"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-[#DDD4C7] bg-white px-4 py-2 text-xs font-medium text-[#232629]"
          >
            <option value="all">Status: All</option>
            <option value="order_received">New / Received</option>
            <option value="confirmed">Confirmed</option>
            <option value="in_production">In Production</option>
            <option value="quality_check">Quality Check</option>
            <option value="out_for_delivery">Out for Delivery</option>
            <option value="delivered">Delivered</option>
          </select>
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#232629] px-4 py-2 text-xs font-semibold text-white hover:bg-[#3A3E42]"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Order Queue Table */}
        <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white lg:col-span-7">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EFEAE2] text-[#5C5852]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Order ID</th>
                  <th className="px-4 py-3 font-semibold">Customer</th>
                  <th className="px-4 py-3 font-semibold">Item</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                  <th className="px-4 py-3 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {filtered.map((o) => {
                  const active = o.id === selected?.id;
                  return (
                    <tr
                      key={o.id}
                      onClick={() => setSelectedOrderId(o.id)}
                      className={cn(
                        "cursor-pointer transition",
                        active ? "bg-[#F5EFE6]" : "hover:bg-[#F9F7F3]"
                      )}
                    >
                      <td className="px-4 py-3.5 font-semibold text-[#232629]">
                        #{o.orderNumber}
                      </td>
                      <td className="px-4 py-3.5 text-[#4A4D50]">{o.customerName}</td>
                      <td className="px-4 py-3.5 text-[#4A4D50]">
                        {o.items[0]?.quantity}× {o.items[0]?.productName} (
                        {o.items[0]?.sizeLabel})
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={cn(
                            "rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize",
                            STATUS_BADGE[o.status] || "bg-[#EFEAE2] text-[#232629]"
                          )}
                        >
                          {o.status.replace(/_/g, " ")}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-[#232629]">
                        {formatNgn(o.total)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Order Detail & Supplier Dispatch Drawer (Mockup #4 + Warm Beige Style) */}
        <div className="lg:col-span-5">
          {selected ? (
            <div className="rounded-2xl border border-[#DDD4C7] bg-white p-6">
              <div className="flex items-start justify-between border-b border-[#EFEAE2] pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#232629]">
                    Order #{selected.orderNumber} Details
                  </h2>
                  <p className="text-xs text-[#6E6962]">
                    {selected.customerName} • {selected.customerEmail}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6E6962]">
                    {selected.address.line1}, {selected.address.lgaArea},{" "}
                    {selected.address.state}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrderId(null)}
                  className="rounded-lg p-1 text-[#6E6962] hover:bg-[#EFEAE2]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* Item & Margin */}
              <div className="mt-4 space-y-2 rounded-xl bg-[#F9F7F3] p-3.5 text-xs">
                {selected.items.map((item) => (
                  <div key={item.id} className="flex justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#232629]">
                        {item.productName} ({item.sizeLabel})
                      </p>
                      <p className="text-[#5C5852]">
                        Mat: {item.matLabel} • Glass: {item.glassLabel}
                      </p>
                      {item.printFileName && (
                        <p className="mt-1 font-mono text-[11px] text-[#8C735B]">
                          Print file: {item.printFileName}
                        </p>
                      )}
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-[#232629]">
                        {formatNgn(item.sellingPrice * item.quantity)}
                      </p>
                      <p className="text-[11px] text-emerald-700">
                        Margin:{" "}
                        {formatNgn(
                          (item.sellingPrice - item.costPriceSnapshot) * item.quantity
                        )}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Fulfilment & Supplier Assignment */}
              <div className="mt-5 space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#4A4D50]">
                    Assign / Swap Partner Workshop
                  </label>
                  <select
                    value={selected.supplierId || suppliers[0]?.id}
                    onChange={(e) => {
                      const sup = suppliers.find((s) => s.id === e.target.value);
                      if (sup) assignOrderSupplier(selected.id, sup.id, sup.name);
                    }}
                    className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
                  >
                    {suppliers.map((sup) => (
                      <option key={sup.id} value={sup.id}>
                        {sup.name} ({sup.location} • {sup.leadTimeDays}d lead)
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-[#4A4D50]">
                      Update Customer Status
                    </label>
                    <select
                      value={selected.status}
                      onChange={(e) =>
                        updateOrderStatus(selected.id, e.target.value as OrderStatus)
                      }
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
                    >
                      <option value="order_received">Order Received</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="in_production">In Production</option>
                      <option value="quality_check">Quality Check</option>
                      <option value="out_for_delivery">Out for Delivery</option>
                      <option value="delivered">Delivered</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#4A4D50]">
                      Expected Ready Date
                    </label>
                    <input
                      type="date"
                      value={expectedDate}
                      onChange={(e) => setExpectedDate(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-[#4A4D50]">
                    Internal Ops Notes
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add workshop or QC instructions..."
                    className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {dispatchedBanner && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" /> Dispatched &amp; logged to order timeline!
                </div>
              )}

              {/* Dispatch Actions: PDF Order Sheet + WhatsApp Click-to-Chat */}
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={`/api/orders/${selected.id}/order-sheet?orderNumber=${encodeURIComponent(selected.orderNumber)}&supplierName=${encodeURIComponent(assignedSupplier?.name || "")}&neededBy=${encodeURIComponent(expectedDate)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-[#232629] bg-white px-4 py-2.5 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
                >
                  <FileText className="h-3.5 w-3.5" /> Order Sheet PDF
                </a>
                <button
                  type="button"
                  onClick={handleDispatchWhatsApp}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
                >
                  <MessageCircle className="h-3.5 w-3.5" /> Dispatch via WhatsApp
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#DDD4C7] bg-white p-10 text-center text-xs text-[#6E6962]">
              Select an order from the inbox to inspect print files and dispatch to a workshop.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
