"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Plus, Shield, Truck, ScrollText, Percent, Cloud } from "lucide-react";
import { useStore } from "@/context/store-context";
import { cn, formatNgn } from "@/lib/utils";

export default function AdminSettingsPage() {
  const {
    settings,
    updateSettings,
    deliveryZones,
    setDeliveryZones,
    staffAccounts,
    setStaffAccounts,
    auditLogs,
    logAudit,
  } = useStore();

  const [tab, setTab] = useState<"vat" | "zones" | "staff" | "audit">("vat");
  const [health, setHealth] = useState<{
    configuredCount: string;
    services: Record<string, string>;
  } | null>(null);

  useEffect(() => {
    fetch("/api/health")
      .then((r) => r.json())
      .then((d) => setHealth(d))
      .catch(() => {});
  }, []);

  // VAT & General
  const [vatEnabled, setVatEnabled] = useState(settings.vatEnabled);
  const [vatRate, setVatRate] = useState(settings.vatRate);
  const [defaultMargin, setDefaultMargin] = useState(settings.defaultMarginPercent);
  const [hubAddress, setHubAddress] = useState(settings.hubAddress);
  const [supportWhatsapp, setSupportWhatsapp] = useState(settings.supportWhatsapp);
  const [lowDpiBlock, setLowDpiBlock] = useState(settings.lowDpiBlockCheckout);
  const [saved, setSaved] = useState(false);

  // Add Zone
  const [zoneName, setZoneName] = useState("");
  const [zoneRegion, setZoneRegion] = useState("");
  const [zoneFee, setZoneFee] = useState(4500);
  const [zoneDays, setZoneDays] = useState("3–5 business days");

  // Add Staff
  const [staffName, setStaffName] = useState("");
  const [staffEmail, setStaffEmail] = useState("");
  const [staffRole, setStaffRole] = useState<"admin" | "staff">("staff");

  function handleSaveGeneral(e: React.FormEvent) {
    e.preventDefault();
    updateSettings({
      vatEnabled,
      vatRate,
      defaultMarginPercent: defaultMargin,
      hubAddress,
      supportWhatsapp,
      lowDpiBlockCheckout: lowDpiBlock,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  function handleAddZone(e: React.FormEvent) {
    e.preventDefault();
    if (!zoneName.trim()) return;
    const id = `zone-${Date.now()}`;
    setDeliveryZones((prev) => [
      ...prev,
      {
        id,
        name: zoneName,
        region: zoneRegion || zoneName,
        lgas: [zoneRegion || "Central Area"],
        feeNgn: zoneFee,
        freeThresholdNgn: 120000,
        estimatedDays: zoneDays,
        isPickup: zoneFee === 0,
        isActive: true,
      },
    ]);
    logAudit("ZONE_ADDED", `delivery_zones/${id}`, `Added delivery zone ${zoneName} (${formatNgn(zoneFee)})`);
    setZoneName("");
    setZoneRegion("");
  }

  function handleAddStaff(e: React.FormEvent) {
    e.preventDefault();
    if (!staffName.trim() || !staffEmail.trim()) return;
    const id = `stf-${Date.now()}`;
    setStaffAccounts((prev) => [
      ...prev,
      {
        id,
        fullName: staffName,
        email: staffEmail,
        role: staffRole,
        active: true,
        addedAt: new Date().toISOString().slice(0, 10),
      },
    ]);
    logAudit("STAFF_ADDED", `users/${staffEmail}`, `Granted ${staffRole} role to ${staffName}`);
    setStaffName("");
    setStaffEmail("");
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#232629]">
          Settings, Delivery Zones, Staff &amp; Audit Log
        </h1>
        <p className="mt-1 text-xs text-[#5C5852]">
          Manage checkout VAT (7.5% default), Nigerian delivery zone rates, Staff vs. Admin permissions, and the full action audit log.
        </p>
      </div>

      {health && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#DDD4C7] bg-white px-5 py-3.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-[#232629]">
            <Cloud className="h-4 w-4 text-[#8C735B]" />
            <span>Live Cloud Integrations ({health.configuredCount} Connected):</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {Object.entries(health.services).map(([k, status]) => (
              <span
                key={k}
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-semibold",
                  status === "configured"
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-amber-50 text-amber-800"
                )}
              >
                {k}: {status === "configured" ? "Live" : "Needs Env Key"}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Sub-navigation Pills */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "vat", label: "Tax (VAT) & Studio Rules", icon: Percent },
          { key: "zones", label: `Delivery Zones (${deliveryZones.length})`, icon: Truck },
          { key: "staff", label: `Staff & Roles (${staffAccounts.length})`, icon: Shield },
          { key: "audit", label: `Audit Log (${auditLogs.length})`, icon: ScrollText },
        ].map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setTab(item.key as typeof tab)}
            className={cn(
              "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition",
              tab === item.key
                ? "border-[#232629] bg-[#232629] text-white"
                : "border-[#DDD4C7] bg-white text-[#232629] hover:bg-[#EFEAE2]"
            )}
          >
            <item.icon className="h-3.5 w-3.5" />
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: VAT & General */}
      {tab === "vat" && (
        <form
          onSubmit={handleSaveGeneral}
          className="max-w-3xl space-y-6 rounded-2xl border border-[#DDD4C7] bg-white p-6 sm:p-8"
        >
          <div className="space-y-4 border-b border-[#EFEAE2] pb-6">
            <h2 className="text-sm font-semibold text-[#232629]">
              Value Added Tax (VAT) Configuration
            </h2>
            <label className="flex items-center gap-3 text-xs font-medium text-[#232629]">
              <input
                type="checkbox"
                checked={vatEnabled}
                onChange={(e) => setVatEnabled(e.target.checked)}
                className="h-4 w-4 accent-[#232629]"
              />
              Apply VAT automatically at checkout
            </label>

            <div className="max-w-xs">
              <label className="block text-xs font-medium text-[#4A4D50]">
                VAT Percentage (%)
              </label>
              <input
                type="number"
                step="0.1"
                min={0}
                max={30}
                value={vatRate}
                onChange={(e) => setVatRate(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm font-semibold"
              />
              <p className="mt-1 text-[11px] text-[#6E6962]">
                Nigerian standard VAT is 7.5%. Changes update live in the Cart &amp; Paystack Checkout.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 border-b border-[#EFEAE2] pb-6 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#4A4D50]">
                Target Gross Margin (%)
              </label>
              <input
                type="number"
                min={5}
                max={90}
                value={defaultMargin}
                onChange={(e) => setDefaultMargin(Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm"
              />
            </div>

            <div className="flex items-end">
              <label className="flex items-center gap-3 rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-xs font-medium text-[#232629]">
                <input
                  type="checkbox"
                  checked={lowDpiBlock}
                  onChange={(e) => setLowDpiBlock(e.target.checked)}
                  className="h-4 w-4 accent-[#232629]"
                />
                Block checkout for photos below 120 DPI
              </label>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#4A4D50]">
                Operator Hub Address (Printed on Supplier Order Sheets)
              </label>
              <input
                type="text"
                value={hubAddress}
                onChange={(e) => setHubAddress(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#4A4D50]">
                Customer Support WhatsApp
              </label>
              <input
                type="text"
                value={supportWhatsapp}
                onChange={(e) => setSupportWhatsapp(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 pt-2">
            <button
              type="submit"
              className="rounded-full bg-[#232629] px-7 py-3 text-xs font-semibold text-white hover:bg-[#3A3E42]"
            >
              Save Store Settings
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" /> Settings saved &amp; applied live!
              </span>
            )}
          </div>
        </form>
      )}

      {/* TAB 2: Delivery Zones Fee Editor */}
      {tab === "zones" && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddZone}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DDD4C7] bg-white p-4 sm:grid-cols-5"
          >
            <input
              type="text"
              required
              placeholder="Zone Name (e.g. Abuja Metro)"
              value={zoneName}
              onChange={(e) => setZoneName(e.target.value)}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="State / Region (e.g. FCT)"
              value={zoneRegion}
              onChange={(e) => setZoneRegion(e.target.value)}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            />
            <input
              type="number"
              placeholder="Delivery Fee (NGN)"
              value={zoneFee}
              onChange={(e) => setZoneFee(Number(e.target.value))}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            />
            <input
              type="text"
              placeholder="Est. Timeline"
              value={zoneDays}
              onChange={(e) => setZoneDays(e.target.value)}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#232629] py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add Zone
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EFEAE2] text-[#4A4D50]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Delivery Zone</th>
                  <th className="px-4 py-3 font-semibold">Region</th>
                  <th className="px-4 py-3 font-semibold">Fee (NGN)</th>
                  <th className="px-4 py-3 font-semibold">Free Delivery Above</th>
                  <th className="px-4 py-3 font-semibold">Timeline</th>
                  <th className="px-4 py-3 text-right font-semibold">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {deliveryZones.map((z) => (
                  <tr key={z.id}>
                    <td className="px-4 py-3 font-semibold text-[#232629]">{z.name}</td>
                    <td className="px-4 py-3 text-[#5C5852]">{z.region}</td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={z.feeNgn}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setDeliveryZones((prev) =>
                            prev.map((x) => (x.id === z.id ? { ...x, feeNgn: val } : x))
                          );
                        }}
                        className="w-24 rounded-lg border border-[#DDD4C7] bg-[#F9F7F3] px-2 py-1 text-xs font-semibold"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        value={z.freeThresholdNgn ?? 0}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setDeliveryZones((prev) =>
                            prev.map((x) =>
                              x.id === z.id ? { ...x, freeThresholdNgn: val } : x
                            )
                          );
                        }}
                        className="w-28 rounded-lg border border-[#DDD4C7] bg-[#F9F7F3] px-2 py-1 text-xs"
                      />
                    </td>
                    <td className="px-4 py-3 text-[#5C5852]">{z.estimatedDays}</td>
                    <td className="px-4 py-3 text-right">
                      <input
                        type="checkbox"
                        checked={z.isActive !== false}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setDeliveryZones((prev) =>
                            prev.map((x) =>
                              x.id === z.id ? { ...x, isActive: checked } : x
                            )
                          );
                        }}
                        className="h-4 w-4 accent-[#232629]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Staff & Admin Role Accounts */}
      {tab === "staff" && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddStaff}
            className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DDD4C7] bg-white p-4 sm:grid-cols-4"
          >
            <input
              type="text"
              required
              placeholder="Staff Full Name"
              value={staffName}
              onChange={(e) => setStaffName(e.target.value)}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              value={staffEmail}
              onChange={(e) => setStaffEmail(e.target.value)}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            />
            <select
              value={staffRole}
              onChange={(e) => setStaffRole(e.target.value as "admin" | "staff")}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
            >
              <option value="staff">Operations Staff (Dispatch &amp; QC)</option>
              <option value="admin">Full Admin (Pricing, Refunds &amp; Settings)</option>
            </select>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#232629] py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Invite Team Member
            </button>
          </form>

          <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#EFEAE2] text-[#4A4D50]">
                <tr>
                  <th className="px-4 py-3 font-semibold">Team Member</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Role</th>
                  <th className="px-4 py-3 text-right font-semibold">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFEAE2]">
                {staffAccounts.map((stf) => (
                  <tr key={stf.id}>
                    <td className="px-4 py-3 font-semibold text-[#232629]">
                      {stf.fullName}
                    </td>
                    <td className="px-4 py-3 text-[#5C5852]">{stf.email}</td>
                    <td className="px-4 py-3">
                      <select
                        value={stf.role}
                        onChange={(e) => {
                          const nextRole = e.target.value as "admin" | "staff";
                          setStaffAccounts((prev) =>
                            prev.map((x) =>
                              x.id === stf.id ? { ...x, role: nextRole } : x
                            )
                          );
                          logAudit(
                            "STAFF_ROLE_CHANGED",
                            `users/${stf.email}`,
                            `Updated ${stf.fullName} role to ${nextRole}`
                          );
                        }}
                        className="rounded-lg border border-[#DDD4C7] bg-[#F9F7F3] px-2.5 py-1 text-xs font-semibold uppercase"
                      >
                        <option value="admin">Admin</option>
                        <option value="staff">Staff</option>
                      </select>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <input
                        type="checkbox"
                        checked={stf.active}
                        onChange={(e) => {
                          const checked = e.target.checked;
                          setStaffAccounts((prev) =>
                            prev.map((x) =>
                              x.id === stf.id ? { ...x, active: checked } : x
                            )
                          );
                        }}
                        className="h-4 w-4 accent-[#232629]"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Chronological Action Audit Log */}
      {tab === "audit" && (
        <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFEAE2] text-[#4A4D50]">
              <tr>
                <th className="px-4 py-3 font-semibold">Timestamp</th>
                <th className="px-4 py-3 font-semibold">Actor</th>
                <th className="px-4 py-3 font-semibold">Action</th>
                <th className="px-4 py-3 font-semibold">Entity</th>
                <th className="px-4 py-3 font-semibold">Detail</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE2]">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-[#F9F7F3]">
                  <td className="whitespace-nowrap px-4 py-3 text-[#6E6962]">
                    {new Date(log.createdAt).toLocaleString("en-NG", {
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td className="px-4 py-3 font-semibold text-[#232629]">
                    {log.actorName}
                  </td>
                  <td className="px-4 py-3">
                    <span className="rounded-md bg-[#EFEAE2] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#8C735B]">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-[#5C5852]">
                    {log.entity}
                  </td>
                  <td className="px-4 py-3 text-[#4A4D50]">{log.detail}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
