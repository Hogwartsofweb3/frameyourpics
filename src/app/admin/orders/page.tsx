"use client";

import { useState } from "react";
import {
  Download,
  FileText,
  MessageCircle,
  Search,
  CheckCircle2,
  X,
  HardDriveDownload,
  ShieldCheck,
} from "lucide-react";
import { useStore } from "@/context/store-context";
import { formatFileSize, triggerOriginalHdDownload } from "@/lib/hd-upload";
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
    settings,
    updateOrderStatus,
    assignOrderSupplier,
    markOrderDispatched,
  } = useStore();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(
    orders[0]?.id || null
  );
  const [expectedDate, setExpectedDate] = useState("2026-12-13");
  const [notes, setNotes] = useState("");
  const [dispatchedBanner, setDispatchedBanner] = useState(false);
  const [downloadNote, setDownloadNote] = useState("");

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

  async function handleDownloadHdOriginal(storageKey?: string, filename?: string) {
    setDownloadNote("Fetching untouched HD original...");
    const result = await triggerOriginalHdDownload({ storageKey, filename });
    if (result.source === "r2") {
      setDownloadNote("Downloading untouched HD original from Cloudflare R2.");
    } else if (result.source === "vault") {
      setDownloadNote("Downloaded untouched HD original from local HD Vault.");
    } else {
      setDownloadNote(
        "Sample seeded order — connect R2 or place a test photo order to download live HD bytes."
      );
    }
    setTimeout(() => setDownloadNote(""), 4000);
  }

  async function handleDispatchWhatsApp() {
    if (!selected || !assignedSupplier) return;
    markOrderDispatched(selected.id, expectedDate, notes);
    setDispatchedBanner(true);
    setTimeout(() => setDispatchedBanner(false), 3000);

    const item = selected.items[0];
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    let hdPrintLink = `${origin}/api/storage/download?key=${encodeURIComponent(
      item?.printFileKey || `originals/${selected.orderNumber}/hd.jpg`
    )}&filename=${encodeURIComponent(item?.printFileName || "HD-Print.jpg")}`;

    // Resolve signed Cloudflare R2 7-day HD download URL when R2 is configured
    if (item?.printFileKey) {
      try {
        const res = await fetch(
          `/api/storage/download?key=${encodeURIComponent(
            item.printFileKey
          )}&filename=${encodeURIComponent(item.printFileName || "HD-Print.jpg")}`
        );
        if (res.ok) {
          const data = await res.json();
          if (!data.isMock && data.downloadUrl) {
            hdPrintLink = data.downloadUrl;
          }
        }
      } catch {
        // Keep API download URL
      }
    }

    const orderSheetUrl = `${origin}/api/orders/${selected.id}/order-sheet?orderNumber=${encodeURIComponent(
      selected.orderNumber
    )}&supplierName=${encodeURIComponent(
      assignedSupplier.name
    )}&neededBy=${encodeURIComponent(expectedDate)}&frameName=${encodeURIComponent(
      item?.productName || ""
    )}&sizeLabel=${encodeURIComponent(item?.sizeLabel || "")}&printKey=${encodeURIComponent(
      item?.printFileKey || ""
    )}`;

    const waUrl = buildSupplierWhatsAppUrl({
      supplierWhatsapp: assignedSupplier.whatsapp,
      supplierName: assignedSupplier.name,
      orderNumber: selected.orderNumber,
      neededBy: expectedDate,
      frameName: item?.productName || "Custom Frame",
      sizeLabel: `${item?.sizeLabel || "A3"} (${item?.dimensionsMm || ""})`,
      quantity: item?.quantity || 1,
      matLabel: item?.matLabel || "None",
      glassLabel: item?.glassLabel || "Standard Clear",
      printFileUrl: item?.isEmptyFrame ? "N/A (Empty Frame Only)" : hdPrintLink,
      previewUrl: orderSheetUrl,
      deliveryInstructions: `Frame & deliver finished piece to FrameYourPics Hub (${settings.hubAddress}) for QC & customer dispatch.`,
    });

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#232629]">
            Orders, Retained HD Print Files &amp; Vendor Dispatch
          </h1>
          <p className="mt-1 text-xs text-[#5C5852]">
            Download untouched customer HD originals, generate PDF order sheets, and send frame + HD photo links to your vendor workshops.
          </p>
        </div>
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
            <option value="confirmed">Dispatched to Vendor</option>
            <option value="in_production">In Production</option>
            <option value="quality_check">Received at Hub (QC)</option>
            <option value="out_for_delivery">Out to Customer</option>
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
                  <th className="px-4 py-3 font-semibold">Frame &amp; Size</th>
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

        {/* Order Detail, Retained HD Print File & Vendor Dispatch Drawer */}
        <div className="lg:col-span-5">
          {selected ? (
            <div className="rounded-2xl border border-[#DDD4C7] bg-white p-6">
              <div className="flex items-start justify-between border-b border-[#EFEAE2] pb-4">
                <div>
                  <h2 className="text-lg font-semibold text-[#232629]">
                    Order #{selected.orderNumber}
                  </h2>
                  <p className="text-xs text-[#6E6962]">
                    {selected.customerName} • {selected.customerPhone} •{" "}
                    {selected.customerEmail}
                  </p>
                  <p className="mt-0.5 text-xs text-[#6E6962]">
                    Customer Delivery: {selected.address.line1}, {selected.address.lgaArea},{" "}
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

              {/* Frame Spec + Retained Original HD File Integrity Card */}
              <div className="mt-4 space-y-3">
                {selected.items.map((item) => (
                  <div
                    key={item.id}
                    className="space-y-3 rounded-2xl border border-[#DDD4C7] bg-[#F9F7F3] p-4 text-xs"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex gap-3">
                        {item.frameImageUrl && (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.frameImageUrl}
                            alt={item.productName}
                            className="h-16 w-12 shrink-0 rounded-md bg-[#EAE7DF] object-contain p-0.5"
                          />
                        )}
                        <div>
                          <p className="font-semibold text-[#232629]">
                            {item.productName} • {item.sizeLabel} ({item.dimensionsMm})
                          </p>
                          <p className="text-[#5C5852]">
                            Mat: {item.matLabel} • Glass: {item.glassLabel}
                          </p>
                          <p className="text-[#5C5852]">Qty: {item.quantity}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-[#232629]">
                          {formatNgn(item.sellingPrice * item.quantity)}
                        </p>
                        <p className="text-[11px] font-semibold text-emerald-700">
                          Margin:{" "}
                          {formatNgn(
                            (item.sellingPrice - item.costPriceSnapshot) * item.quantity
                          )}
                        </p>
                      </div>
                    </div>

                    {/* Retained HD Original Print File Panel */}
                    {!item.isEmptyFrame ? (
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1 font-semibold text-emerald-900">
                            <ShieldCheck className="h-4 w-4 text-emerald-700" />
                            Retained HD Original Print File
                          </span>
                          {item.effectiveDpi && (
                            <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-bold text-white">
                              {item.effectiveDpi} DPI
                            </span>
                          )}
                        </div>
                        <p className="mt-1 truncate font-mono text-[11px] text-emerald-900">
                          {item.printFileName || `${selected.orderNumber}-HD-Original.jpg`}
                        </p>
                        <p className="mt-0.5 text-[11px] text-emerald-800">
                          {item.printWidthPx && item.printHeightPx
                            ? `${item.printWidthPx} × ${item.printHeightPx} px • `
                            : "Full Camera Resolution • "}
                          {formatFileSize(item.printFileSizeBytes)} • Zero Compression
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            handleDownloadHdOriginal(
                              item.printFileKey,
                              item.printFileName || `${selected.orderNumber}-HD.jpg`
                            )
                          }
                          className="mt-2.5 inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#232629] px-3 py-2 text-xs font-semibold text-white hover:bg-[#3A3E42]"
                        >
                          <HardDriveDownload className="h-3.5 w-3.5" />
                          Download Original HD Picture
                        </button>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-[#EFEAE2] px-3 py-2 text-[11px] font-medium text-[#5C5852]">
                        Empty Frame Order — No photo printing required.
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {downloadNote && (
                <p className="mt-2 rounded-lg bg-[#EFEAE2] px-3 py-2 text-[11px] font-medium text-[#232629]">
                  {downloadNote}
                </p>
              )}

              {/* Fulfilment & Vendor Assignment */}
              <div className="mt-5 space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-[#4A4D50]">
                    1. Select Vendor Workshop to Frame This Order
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
                      Order Pipeline Stage
                    </label>
                    <select
                      value={selected.status}
                      onChange={(e) =>
                        updateOrderStatus(selected.id, e.target.value as OrderStatus)
                      }
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
                    >
                      <option value="order_received">1. Order Received</option>
                      <option value="confirmed">2. Sent to Vendor</option>
                      <option value="in_production">3. Vendor Framing</option>
                      <option value="quality_check">4. Received by Us (Hub QC)</option>
                      <option value="out_for_delivery">5. Dispatched to Customer</option>
                      <option value="delivered">6. Delivered</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-semibold text-[#4A4D50]">
                      Vendor Due at Hub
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
                    Special Instructions for Vendor
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Print on archival lustre paper, deliver to Lekki Hub for QC..."
                    className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
                  />
                </div>
              </div>

              {dispatchedBanner && (
                <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" /> Frame specs + HD link sent to vendor!
                </div>
              )}

              {/* Dispatch Actions: PDF Order Sheet + WhatsApp with Uncompressed HD Link */}
              <div className="mt-5 flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={`/api/orders/${selected.id}/order-sheet?orderNumber=${encodeURIComponent(
                    selected.orderNumber
                  )}&supplierName=${encodeURIComponent(
                    assignedSupplier?.name || ""
                  )}&neededBy=${encodeURIComponent(
                    expectedDate
                  )}&frameName=${encodeURIComponent(
                    selected.items[0]?.productName || ""
                  )}&sizeLabel=${encodeURIComponent(
                    selected.items[0]?.sizeLabel || ""
                  )}&dimensionsMm=${encodeURIComponent(
                    selected.items[0]?.dimensionsMm || ""
                  )}&matLabel=${encodeURIComponent(
                    selected.items[0]?.matLabel || ""
                  )}&glassLabel=${encodeURIComponent(
                    selected.items[0]?.glassLabel || ""
                  )}&printKey=${encodeURIComponent(
                    selected.items[0]?.printFileKey || ""
                  )}`}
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
                  <MessageCircle className="h-3.5 w-3.5" /> Send Frame + HD Link
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[#DDD4C7] bg-white p-10 text-center text-xs text-[#6E6962]">
              Select an order from the inbox to download the retained HD original and send specs to your vendor.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
