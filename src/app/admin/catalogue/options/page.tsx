"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useStore } from "@/context/store-context";
import { formatNgn } from "@/lib/utils";

export default function AdminMatAndGlassOptionsPage() {
  const { matOptions, setMatOptions, glassOptions, setGlassOptions, logAudit } =
    useStore();

  const [matName, setMatName] = useState("");
  const [matColourName, setMatColourName] = useState("");
  const [matHex, setMatHex] = useState("#EAE3D5");
  const [matCost, setMatCost] = useState(1800);
  const [matPrice, setMatPrice] = useState(3500);

  const [glassName, setGlassName] = useState("");
  const [glassDesc, setGlassDesc] = useState("");
  const [glassAntiGlare, setGlassAntiGlare] = useState(true);
  const [glassCost, setGlassCost] = useState(3000);
  const [glassPrice, setGlassPrice] = useState(5500);

  function addMat(e: React.FormEvent) {
    e.preventDefault();
    if (!matName.trim()) return;
    const id = `mat-${Date.now()}`;
    setMatOptions((prev) => [
      ...prev,
      {
        id,
        name: matName,
        colourName: matColourName || matName,
        colourHex: matHex,
        widthMm: 50,
        costPrice: matCost,
        sellingPrice: matPrice,
        isAvailable: true,
      },
    ]);
    logAudit("MAT_ADDED", `mat_options/${id}`, `Added mat option ${matName}`);
    setMatName("");
    setMatColourName("");
  }

  function addGlass(e: React.FormEvent) {
    e.preventDefault();
    if (!glassName.trim()) return;
    const id = `glass-${Date.now()}`;
    setGlassOptions((prev) => [
      ...prev,
      {
        id,
        name: glassName,
        description: glassDesc || "Custom glazing option",
        isAntiGlare: glassAntiGlare,
        isAcrylic: glassAntiGlare,
        costPrice: glassCost,
        sellingPrice: glassPrice,
        isAvailable: true,
      },
    ]);
    logAudit("GLASS_ADDED", `glass_options/${id}`, `Added glass option ${glassName}`);
    setGlassName("");
    setGlassDesc("");
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="font-serif text-3xl font-semibold text-[#232629]">
          Mat Boards &amp; Glazing Options Manager
        </h1>
        <p className="mt-1 text-xs text-[#5C5852]">
          Configure archival mat colours, default widths, glazing types, vendor costs, and live retail pricing.
        </p>
      </div>

      {/* Mat Board Options CRUD */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-[#232629]">
          Mat / Mount Board Options
        </h2>

        <form
          onSubmit={addMat}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DDD4C7] bg-white p-4 sm:grid-cols-6"
        >
          <input
            type="text"
            required
            placeholder="Mat Name (e.g. Warm Sand)"
            value={matName}
            onChange={(e) => setMatName(e.target.value)}
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs sm:col-span-2"
          />
          <input
            type="text"
            placeholder="Short Swatch Label"
            value={matColourName}
            onChange={(e) => setMatColourName(e.target.value)}
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
          />
          <input
            type="number"
            placeholder="Vendor Cost (NGN)"
            value={matCost}
            onChange={(e) => setMatCost(Number(e.target.value))}
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
          />
          <input
            type="number"
            placeholder="Retail Price (NGN)"
            value={matPrice}
            onChange={(e) => setMatPrice(Number(e.target.value))}
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={matHex}
              onChange={(e) => setMatHex(e.target.value)}
              className="h-9 w-11 cursor-pointer rounded border border-[#DDD4C7]"
            />
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#232629] py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
        </form>

        <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFEAE2] text-[#4A4D50]">
              <tr>
                <th className="px-4 py-3 font-semibold">Swatch &amp; Name</th>
                <th className="px-4 py-3 font-semibold">Default Width</th>
                <th className="px-4 py-3 font-semibold">Vendor Cost</th>
                <th className="px-4 py-3 font-semibold">Retail Add-On</th>
                <th className="px-4 py-3 font-semibold">Margin</th>
                <th className="px-4 py-3 text-right font-semibold">Available</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE2]">
              {matOptions.map((m) => (
                <tr key={m.id}>
                  <td className="px-4 py-3 font-semibold text-[#232629]">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="h-5 w-5 rounded border border-black/20"
                        style={{
                          backgroundColor:
                            m.colourHex === "transparent" ? "#FFFFFF" : m.colourHex,
                        }}
                      />
                      <span>{m.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-[#5C5852]">{m.widthMm} mm</td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={m.costPrice}
                      disabled={m.id === "mat-none"}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setMatOptions((prev) =>
                          prev.map((x) => (x.id === m.id ? { ...x, costPrice: val } : x))
                        );
                      }}
                      className="w-24 rounded-lg border border-[#DDD4C7] bg-[#F9F7F3] px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={m.sellingPrice}
                      disabled={m.id === "mat-none"}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setMatOptions((prev) =>
                          prev.map((x) =>
                            x.id === m.id ? { ...x, sellingPrice: val } : x
                          )
                        );
                      }}
                      className="w-24 rounded-lg border border-[#DDD4C7] bg-[#F9F7F3] px-2 py-1 text-xs font-semibold"
                    />
                  </td>
                  <td className="px-4 py-3 font-semibold text-emerald-700">
                    {formatNgn(m.sellingPrice - m.costPrice)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="checkbox"
                      checked={m.isAvailable}
                      disabled={m.id === "mat-none"}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setMatOptions((prev) =>
                          prev.map((x) =>
                            x.id === m.id ? { ...x, isAvailable: checked } : x
                          )
                        );
                        logAudit(
                          "MAT_TOGGLED",
                          `mat_options/${m.id}`,
                          `${m.name} availability set to ${checked}`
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
      </section>

      {/* Glass & Glazing CRUD */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-semibold text-[#232629]">
          Glass &amp; Glazing Options
        </h2>

        <form
          onSubmit={addGlass}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DDD4C7] bg-white p-4 sm:grid-cols-6"
        >
          <input
            type="text"
            required
            placeholder="Glazing Name (e.g. UV Museum Acrylic)"
            value={glassName}
            onChange={(e) => setGlassName(e.target.value)}
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs sm:col-span-2"
          />
          <input
            type="text"
            placeholder="Short description"
            value={glassDesc}
            onChange={(e) => setGlassDesc(e.target.value)}
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
          />
          <input
            type="number"
            placeholder="Cost (NGN)"
            value={glassCost}
            onChange={(e) => setGlassCost(Number(e.target.value))}
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
          />
          <input
            type="number"
            placeholder="Retail (NGN)"
            value={glassPrice}
            onChange={(e) => setGlassPrice(Number(e.target.value))}
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1 text-[11px]">
              <input
                type="checkbox"
                checked={glassAntiGlare}
                onChange={(e) => setGlassAntiGlare(e.target.checked)}
                className="accent-[#232629]"
              />
              Matte
            </label>
            <button
              type="submit"
              className="inline-flex flex-1 items-center justify-center gap-1 rounded-full bg-[#232629] py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" /> Add
            </button>
          </div>
        </form>

        <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#EFEAE2] text-[#4A4D50]">
              <tr>
                <th className="px-4 py-3 font-semibold">Glazing Option</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold">Vendor Cost</th>
                <th className="px-4 py-3 font-semibold">Retail Add-On</th>
                <th className="px-4 py-3 text-right font-semibold">Available</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EFEAE2]">
              {glassOptions.map((g) => (
                <tr key={g.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-[#232629]">{g.name}</p>
                    <p className="text-[11px] text-[#6E6962]">{g.description}</p>
                  </td>
                  <td className="px-4 py-3 text-[#5C5852]">
                    {g.isAntiGlare ? "Anti-Glare / Acrylic" : "Clear Optical Glass"}
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={g.costPrice}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setGlassOptions((prev) =>
                          prev.map((x) => (x.id === g.id ? { ...x, costPrice: val } : x))
                        );
                      }}
                      className="w-24 rounded-lg border border-[#DDD4C7] bg-[#F9F7F3] px-2 py-1 text-xs"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="number"
                      value={g.sellingPrice}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setGlassOptions((prev) =>
                          prev.map((x) =>
                            x.id === g.id ? { ...x, sellingPrice: val } : x
                          )
                        );
                      }}
                      className="w-24 rounded-lg border border-[#DDD4C7] bg-[#F9F7F3] px-2 py-1 text-xs font-semibold"
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <input
                      type="checkbox"
                      checked={g.isAvailable}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setGlassOptions((prev) =>
                          prev.map((x) =>
                            x.id === g.id ? { ...x, isAvailable: checked } : x
                          )
                        );
                        logAudit(
                          "GLASS_TOGGLED",
                          `glass_options/${g.id}`,
                          `${g.name} availability set to ${checked}`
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
      </section>
    </div>
  );
}
