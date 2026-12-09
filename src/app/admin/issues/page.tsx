"use client";

import { useState } from "react";
import { RotateCcw, Wallet } from "lucide-react";
import { useStore } from "@/context/store-context";
import { formatNgn } from "@/lib/utils";

export default function AdminIssuesPage() {
  const { issues, updateIssueStatus } = useStore();
  const [refundInputs, setRefundInputs] = useState<Record<string, number>>({});

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#232629]">
          Refunds, Remakes &amp; 48-Hour Guarantee Claims
        </h1>
        <p className="mt-1 text-xs text-[#5C5852]">
          Review transit damage claims, dispatch zero-cost workshop remakes, or issue Paystack refunds.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFEAE2] text-[#4A4D50]">
              <tr>
                <th className="px-4 py-3.5 font-semibold">Order</th>
                <th className="px-4 py-3.5 font-semibold">Customer &amp; Workshop</th>
                <th className="px-4 py-3.5 font-semibold">Claim Details</th>
                <th className="px-4 py-3.5 font-semibold">Status</th>
                <th className="px-4 py-3.5 font-semibold">Quick Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE2]">
              {issues.map((iss) => (
                <tr key={iss.id}>
                  <td className="px-4 py-3.5 font-semibold text-[#232629]">
                    #{iss.orderNumber}
                  </td>
                  <td className="px-4 py-3.5 text-[#4A4D50]">
                    <p className="font-semibold text-[#232629]">{iss.customerName}</p>
                    <p className="text-[11px] text-[#6E6962]">{iss.supplierName}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[#4A4D50]">
                    <p className="font-semibold text-[#232629]">{iss.reason}</p>
                    <p className="text-[11px]">{iss.description}</p>
                    {iss.refundAmountNgn > 0 && (
                      <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                        Refunded: {formatNgn(iss.refundAmountNgn)}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5">
                    <select
                      value={iss.status}
                      onChange={(e) =>
                        updateIssueStatus(
                          iss.id,
                          e.target.value as typeof iss.status
                        )
                      }
                      className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-2.5 py-1.5 text-xs font-medium"
                    >
                      <option value="open">Open</option>
                      <option value="under_review">Under Review</option>
                      <option value="remake_ordered">Remake Ordered</option>
                      <option value="refunded">Refunded (Paystack)</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateIssueStatus(iss.id, "remake_ordered", 0)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#232629] px-3 py-1 text-[11px] font-semibold text-[#232629] hover:bg-[#EFEAE2]"
                      >
                        <RotateCcw className="h-3 w-3" /> Order Remake
                      </button>
                      <input
                        type="number"
                        placeholder="Refund ₦"
                        value={refundInputs[iss.id] || ""}
                        onChange={(e) =>
                          setRefundInputs((prev) => ({
                            ...prev,
                            [iss.id]: Number(e.target.value),
                          }))
                        }
                        className="w-24 rounded-lg border border-[#DDD4C7] bg-[#F9F7F3] px-2 py-1 text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateIssueStatus(
                            iss.id,
                            "refunded",
                            refundInputs[iss.id] || 35000
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-full bg-[#232629] px-3 py-1 text-[11px] font-semibold text-white hover:bg-[#3A3E42]"
                      >
                        <Wallet className="h-3 w-3" /> Refund
                      </button>
                    </div>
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
