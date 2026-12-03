"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { useStore } from "@/context/store-context";

export default function AdminSettingsPage() {
  const { settings, updateSettings } = useStore();
  const [vatEnabled, setVatEnabled] = useState(settings.vatEnabled);
  const [vatRate, setVatRate] = useState(settings.vatRate);
  const [defaultMargin, setDefaultMargin] = useState(settings.defaultMarginPercent);
  const [hubAddress, setHubAddress] = useState(settings.hubAddress);
  const [supportWhatsapp, setSupportWhatsapp] = useState(settings.supportWhatsapp);
  const [lowDpiBlock, setLowDpiBlock] = useState(settings.lowDpiBlockCheckout);
  const [saved, setSaved] = useState(false);

  function handleSave(e: React.FormEvent) {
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

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#232629]">
          Store Settings, Tax (VAT) &amp; Pricing Rules
        </h1>
        <p className="mt-1 text-xs text-[#5C5852]">
          Configure checkout VAT percentage (7.5% default), margin targets, and Lagos hub dispatch details.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-[#DDD4C7] bg-white p-6 sm:p-8"
      >
        {/* VAT Configuration */}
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

        {/* Margin & Studio Rules */}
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

        {/* Operations Hub & Support */}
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
    </div>
  );
}
