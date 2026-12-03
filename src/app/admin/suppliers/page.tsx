"use client";

import { useState } from "react";
import { Download, Plus } from "lucide-react";
import { useStore } from "@/context/store-context";
import { formatNgn } from "@/lib/utils";

export default function AdminSuppliersPage() {
  const { suppliers, addSupplier, supplierPayments, markSupplierPaymentPaid } =
    useStore();

  const [ledgerFilter, setLedgerFilter] = useState<"all" | "owed" | "paid">("all");
  const [showAdd, setShowAdd] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [location, setLocation] = useState("Lagos");
  const [specialities, setSpecialities] = useState("Oak & Walnut");

  const filteredPayments = supplierPayments.filter(
    (p) => ledgerFilter === "all" || p.status === ledgerFilter
  );

  function handleAddSupplier(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    addSupplier({
      id: `sup-${Date.now()}`,
      name,
      contactPerson: contact || "Workshop Lead",
      whatsapp: whatsapp || "+2348030000000",
      email: "",
      location,
      specialities,
      leadTimeDays: 3,
      reliabilityScore: 95,
      paymentTerms: "Weekly settlement",
      status: "active",
    });
    setName("");
    setContact("");
    setWhatsapp("");
    setShowAdd(false);
  }

  function exportLedgerCsv() {
    const headers = ["TransID", "Supplier", "RefOrder", "AmountNGN", "Status", "PaymentDate"];
    const rows = filteredPayments.map((p) => [
      p.transactionCode,
      p.supplierName,
      p.orderNumber,
      p.amountNgn,
      p.status,
      p.paymentDateLabel,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "frameyourpics-supplier-ledger.csv";
    a.click();
  }

  return (
    <div className="space-y-10">
      {/* Top Section: Internal Supplier Directory (Mockup #12) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="font-serif text-3xl font-semibold text-[#232629]">
            Internal Supplier Directory
          </h1>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#232629] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3A3E42]"
          >
            <Plus className="h-3.5 w-3.5" /> Add New Supplier
          </button>
        </div>

        {showAdd && (
          <form
            onSubmit={handleAddSupplier}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DDD4C7] bg-white p-5 sm:grid-cols-5"
          >
            <input
              type="text"
              required
              placeholder="Workshop Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="Contact Person"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            />
            <input
              type="text"
              required
              placeholder="WhatsApp (+234...)"
              value={whatsapp}
              onChange={(e) => setWhatsapp(e.target.value)}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Location (e.g. Surulere, Lagos)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="rounded-full bg-[#232629] py-2 text-xs font-semibold text-white"
            >
              Save Supplier
            </button>
          </form>
        )}

        <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EFEAE2] text-[#4A4D50]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Supplier Name</th>
                  <th className="px-5 py-3.5 font-semibold">Contact &amp; Location</th>
                  <th className="px-5 py-3.5 font-semibold">Lead Time</th>
                  <th className="px-5 py-3.5 font-semibold">Reliability</th>
                  <th className="px-5 py-3.5 font-semibold">Primary Sourcing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {suppliers.map((sup) => (
                  <tr key={sup.id} className="hover:bg-[#F9F7F3]">
                    <td className="px-5 py-3.5 font-semibold text-[#232629]">
                      {sup.name}
                    </td>
                    <td className="px-5 py-3.5 text-[#4A4D50]">
                      {sup.contactPerson} | {sup.location}
                    </td>
                    <td className="px-5 py-3.5 text-[#4A4D50]">
                      {sup.leadTimeDays}–{sup.leadTimeDays + 2} days
                    </td>
                    <td className="px-5 py-3.5">
                      <span className="rounded-full bg-[#EFEAE2] px-3 py-1 text-[11px] font-medium text-[#232629]">
                        {sup.reliabilityScore}% (
                        {sup.reliabilityScore >= 95
                          ? "Excellent"
                          : sup.reliabilityScore >= 90
                            ? "On-Time"
                            : "Fair"}
                        )
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[#4A4D50]">{sup.specialities}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Bottom Section: Supplier Payments Ledger (Mockup #12) */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <h2 className="font-serif text-2xl font-semibold text-[#232629]">
              Supplier Payments Ledger
            </h2>
            <select
              value={ledgerFilter}
              onChange={(e) => setLedgerFilter(e.target.value as typeof ledgerFilter)}
              className="rounded-xl border border-[#DDD4C7] bg-white px-3 py-1.5 text-xs font-medium text-[#232629]"
            >
              <option value="all">Status: All</option>
              <option value="owed">Owed</option>
              <option value="paid">Paid</option>
            </select>
          </div>

          <button
            type="button"
            onClick={exportLedgerCsv}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#232629] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3A3E42]"
          >
            <Download className="h-3.5 w-3.5" /> Export Ledger CSV
          </button>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EFEAE2] text-[#4A4D50]">
                <tr>
                  <th className="px-5 py-3.5 font-semibold">Trans. ID</th>
                  <th className="px-5 py-3.5 font-semibold">Supplier</th>
                  <th className="px-5 py-3.5 font-semibold">Ref Order</th>
                  <th className="px-5 py-3.5 font-semibold">Amount</th>
                  <th className="px-5 py-3.5 font-semibold">Status</th>
                  <th className="px-5 py-3.5 font-semibold">Payment Date / Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {filteredPayments.map((pay) => (
                  <tr key={pay.id} className="hover:bg-[#F9F7F3]">
                    <td className="px-5 py-3.5 font-semibold text-[#232629]">
                      {pay.transactionCode}
                    </td>
                    <td className="px-5 py-3.5 text-[#4A4D50]">{pay.supplierName}</td>
                    <td className="px-5 py-3.5 text-[#4A4D50]">{pay.orderNumber}</td>
                    <td className="px-5 py-3.5 font-semibold text-[#232629]">
                      {formatNgn(pay.amountNgn)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                          pay.status === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {pay.status === "paid" ? "Paid" : "Owed"}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-[#4A4D50]">
                      {pay.status === "paid" ? (
                        <span>
                          {pay.paymentDateLabel}
                          {pay.paymentReference ? ` (${pay.paymentReference})` : ""}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            markSupplierPaymentPaid(
                              pay.id,
                              `TRF-${Date.now().toString().slice(-6)}`
                            )
                          }
                          className="rounded-full border border-[#232629] px-3 py-1 text-[11px] font-semibold text-[#232629] hover:bg-[#232629] hover:text-white"
                        >
                          Mark Paid
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </div>
  );
}
