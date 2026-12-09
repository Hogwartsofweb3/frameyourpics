"use client";

import { useState } from "react";
import { CheckCircle2, Truck } from "lucide-react";
import { useStore } from "@/context/store-context";
import type { FulfilmentRoute } from "@/types";
import { cn } from "@/lib/utils";

export default function AdminShipmentsPage() {
  const { orders, updateOrderShipment, updateOrderStatus } = useStore();
  const [selectedId, setSelectedId] = useState<string>(orders[0]?.id || "");
  const [savedToast, setSavedToast] = useState(false);

  const selected = orders.find((o) => o.id === selectedId) || orders[0];
  const [route, setRoute] = useState<FulfilmentRoute>(selected?.fulfilmentRoute || "hub");
  const [courier, setCourier] = useState(selected?.courier || "");
  const [trackingRef, setTrackingRef] = useState(selected?.trackingRef || "");
  const [podUrl, setPodUrl] = useState(selected?.proofOfDeliveryUrl || "");

  function selectOrder(orderId: string) {
    setSelectedId(orderId);
    const ord = orders.find((o) => o.id === orderId);
    if (ord) {
      setRoute(ord.fulfilmentRoute);
      setCourier(ord.courier || "");
      setTrackingRef(ord.trackingRef || "");
      setPodUrl(ord.proofOfDeliveryUrl || "");
    }
  }

  function handleSaveShipment(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    updateOrderShipment(selected.id, {
      fulfilmentRoute: route,
      courier,
      trackingRef,
      proofOfDeliveryUrl: podUrl,
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2200);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#232629]">
          Shipments, Riders &amp; Courier Tracking
        </h1>
        <p className="mt-1 text-xs text-[#5C5852]">
          Assign fulfilment routes (Via Hub, Direct from Workshop, Hybrid), record tracking numbers, and log proof of delivery.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white lg:col-span-7">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EFEAE2] text-[#4A4D50]">
                <tr>
                  <th className="px-4 py-3.5 font-semibold">Order</th>
                  <th className="px-4 py-3.5 font-semibold">Destination</th>
                  <th className="px-4 py-3.5 font-semibold">Route</th>
                  <th className="px-4 py-3.5 font-semibold">Courier &amp; Tracking</th>
                  <th className="px-4 py-3.5 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {orders.map((o) => (
                  <tr
                    key={o.id}
                    onClick={() => selectOrder(o.id)}
                    className={cn(
                      "cursor-pointer transition",
                      selected?.id === o.id ? "bg-[#F5EFE6]" : "hover:bg-[#F9F7F3]"
                    )}
                  >
                    <td className="px-4 py-3.5 font-semibold text-[#232629]">
                      #{o.orderNumber}
                    </td>
                    <td className="px-4 py-3.5 text-[#4A4D50]">
                      {o.address.lgaArea}, {o.address.state}
                    </td>
                    <td className="px-4 py-3.5 font-semibold uppercase text-[#8C735B]">
                      {o.fulfilmentRoute}
                    </td>
                    <td className="px-4 py-3.5 text-[#4A4D50]">
                      {o.courier || "Unassigned"}
                      {o.trackingRef ? ` (${o.trackingRef})` : ""}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className="rounded-full bg-[#EFEAE2] px-2.5 py-0.5 text-[11px] font-medium capitalize">
                        {o.status.replace(/_/g, " ")}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Shipment Tracking Editor Drawer */}
        {selected && (
          <form
            onSubmit={handleSaveShipment}
            className="space-y-4 rounded-2xl border border-[#DDD4C7] bg-white p-6 lg:col-span-5"
          >
            <div className="flex items-center gap-2 border-b border-[#EFEAE2] pb-3">
              <Truck className="h-5 w-5 text-[#8C735B]" />
              <div>
                <h2 className="text-base font-semibold text-[#232629]">
                  Manage Shipment • #{selected.orderNumber}
                </h2>
                <p className="text-xs text-[#6E6962]">
                  {selected.customerName} • {selected.address.line1},{" "}
                  {selected.address.state}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A4D50]">
                Fulfilment Route
              </label>
              <select
                value={route}
                onChange={(e) => setRoute(e.target.value as FulfilmentRoute)}
                className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
              >
                <option value="hub">Via Lekki Operator Hub (Inspect &amp; Repackage)</option>
                <option value="direct">Direct from Trusted Workshop</option>
                <option value="hybrid">Hybrid Regional Dispatch</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A4D50]">
                Courier / Dispatch Rider
              </label>
              <input
                type="text"
                value={courier}
                onChange={(e) => setCourier(e.target.value)}
                placeholder="e.g. FrameYourPics Lagos Rider / GIG Logistics"
                className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A4D50]">
                Tracking Reference / Waybill #
              </label>
              <input
                type="text"
                value={trackingRef}
                onChange={(e) => setTrackingRef(e.target.value)}
                placeholder="e.g. FYP-LAG-9042"
                className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#4A4D50]">
                Proof of Delivery Note / Photo Link
              </label>
              <input
                type="text"
                value={podUrl}
                onChange={(e) => setPodUrl(e.target.value)}
                placeholder="Signed by recipient / R2 link..."
                className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="submit"
                className="rounded-full bg-[#232629] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3A3E42]"
              >
                Save Tracking Info
              </button>
              <button
                type="button"
                onClick={() =>
                  updateOrderStatus(
                    selected.id,
                    "out_for_delivery",
                    `Dispatched via ${courier || "courier"} ${trackingRef ? `(${trackingRef})` : ""}`
                  )
                }
                className="rounded-full border border-[#232629] bg-white px-4 py-2.5 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
              >
                Mark Out for Delivery
              </button>
              <button
                type="button"
                onClick={() => updateOrderStatus(selected.id, "delivered")}
                className="rounded-full bg-emerald-700 px-4 py-2.5 text-xs font-semibold text-white hover:bg-emerald-800"
              >
                Mark Delivered
              </button>
            </div>

            {savedToast && (
              <p className="flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Shipment tracking updated!
              </p>
            )}
          </form>
        )}
      </div>
    </div>
  );
}
