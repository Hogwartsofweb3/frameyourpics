"use client";

import { useStore } from "@/context/store-context";

export default function AdminShipmentsPage() {
  const { orders } = useStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#232629]">
          Shipments &amp; Delivery Log
        </h1>
        <p className="mt-1 text-xs text-[#5C5852]">
          Track hub inspection, direct workshop dispatch, Lagos riders, and interstate couriers.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFEAE2] text-[#4A4D50]">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Order</th>
                <th className="px-5 py-3.5 font-semibold">Destination</th>
                <th className="px-5 py-3.5 font-semibold">Fulfilment Route</th>
                <th className="px-5 py-3.5 font-semibold">Courier / Tracking</th>
                <th className="px-5 py-3.5 font-semibold">Delivery Window</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE2]">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-[#F9F7F3]">
                  <td className="px-5 py-3.5 font-semibold text-[#232629]">
                    #{o.orderNumber}
                  </td>
                  <td className="px-5 py-3.5 text-[#4A4D50]">
                    {o.address.lgaArea}, {o.address.state}
                  </td>
                  <td className="px-5 py-3.5 uppercase text-[#8C735B] font-semibold">
                    {o.fulfilmentRoute}
                  </td>
                  <td className="px-5 py-3.5 text-[#4A4D50]">
                    {o.courier || "Pending Rider Assignment"}{" "}
                    {o.trackingRef ? `(${o.trackingRef})` : ""}
                  </td>
                  <td className="px-5 py-3.5 text-[#4A4D50]">{o.estimatedDelivery}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
