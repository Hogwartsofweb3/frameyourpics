"use client";

import { useStore } from "@/context/store-context";

export default function AdminIssuesPage() {
  const { issues, updateIssueStatus } = useStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#232629]">
          Refunds, Remakes &amp; Customer Issues
        </h1>
        <p className="mt-1 text-xs text-[#5C5852]">
          Review 48-hour damage claims, trigger vendor remakes, or log Paystack refunds.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFEAE2] text-[#4A4D50]">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Order</th>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">Workshop</th>
                <th className="px-5 py-3.5 font-semibold">Reason &amp; Notes</th>
                <th className="px-5 py-3.5 font-semibold">Resolution</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE2]">
              {issues.map((iss) => (
                <tr key={iss.id}>
                  <td className="px-5 py-3.5 font-semibold text-[#232629]">
                    #{iss.orderNumber}
                  </td>
                  <td className="px-5 py-3.5 text-[#4A4D50]">{iss.customerName}</td>
                  <td className="px-5 py-3.5 text-[#4A4D50]">{iss.supplierName}</td>
                  <td className="px-5 py-3.5 text-[#4A4D50]">
                    <p className="font-semibold text-[#232629]">{iss.reason}</p>
                    <p className="text-[11px]">{iss.description}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <select
                      value={iss.status}
                      onChange={(e) =>
                        updateIssueStatus(
                          iss.id,
                          e.target.value as typeof iss.status
                        )
                      }
                      className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-1.5 text-xs font-medium"
                    >
                      <option value="open">Open</option>
                      <option value="under_review">Under Review</option>
                      <option value="remake_ordered">Remake Ordered</option>
                      <option value="refunded">Refunded (Paystack)</option>
                      <option value="resolved">Resolved</option>
                    </select>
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
