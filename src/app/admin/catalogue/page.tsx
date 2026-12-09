"use client";

import Link from "next/link";
import { useState } from "react";
import { Archive, CheckCircle2, Plus, Search, Sliders } from "lucide-react";
import { useStore } from "@/context/store-context";
import type { FrameProduct } from "@/types";
import { cn, formatNgn } from "@/lib/utils";

export default function AdminCataloguePage() {
  const { products, setProducts, suppliers, logAudit } = useStore();
  const [search, setSearch] = useState("");
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id || "");
  const [showAdd, setShowAdd] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const [newName, setNewName] = useState("");
  const [newMaterial, setNewMaterial] = useState<FrameProduct["material"]>("Wood");
  const [newStyle, setNewStyle] = useState<FrameProduct["style"]>("Classic");
  const [newHex, setNewHex] = useState("#6E4F3A");
  const [newBasePrice, setNewBasePrice] = useState(36000);

  const filteredList = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.code.toLowerCase().includes(search.toLowerCase())
  );

  const selected = products.find((p) => p.id === selectedProdId) || products[0];

  function patchProduct(productId: string, patch: Partial<FrameProduct>) {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, ...patch } : p))
    );
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1800);
  }

  function handleAddProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    const nextNum = products.length + 1;
    const code = `FYP-${String(nextNum).padStart(2, "0")}`;
    const id = `prod-${Date.now()}`;
    const slug = `${code.toLowerCase()}-${newName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")}`;
    const cost = Math.round(newBasePrice * 0.58);

    setProducts((prev) => [
      {
        id,
        code,
        slug,
        name: newName,
        subtitle: `Handcrafted ${newMaterial.toLowerCase()} frame`,
        description: `Curated ${newName} frame vetted by FrameYourPics.`,
        material: newMaterial,
        style: newStyle,
        colour: newName,
        colourHex: newHex,
        frameWidthMm: 26,
        frameDepthMm: 28,
        rebateMm: 6,
        images: [products[0].images[0]],
        aperture: products[0].aperture,
        primarySupplierId: suppliers[0]?.id,
        backupSupplierId: suppliers[1]?.id,
        leadTimeDays: 3,
        allowEmptyFrame: true,
        isFeatured: false,
        status: "active",
        variants: [
          {
            id: `${id}-a4`,
            productId: id,
            sku: `${code}-A4`,
            sizeLabel: "A4",
            innerWidthMm: 210,
            innerHeightMm: 297,
            weightKg: 1.1,
            costPrice: cost,
            sellingPrice: newBasePrice,
            emptyFramePrice: Math.round(newBasePrice * 0.8),
            isAvailable: true,
          },
          {
            id: `${id}-a3`,
            productId: id,
            sku: `${code}-A3`,
            sizeLabel: "A3",
            innerWidthMm: 297,
            innerHeightMm: 420,
            weightKg: 1.7,
            costPrice: Math.round(cost * 1.35),
            sellingPrice: Math.round(newBasePrice * 1.35),
            emptyFramePrice: Math.round(newBasePrice * 1.1),
            isAvailable: true,
          },
        ],
      },
      ...prev,
    ]);
    logAudit("PRODUCT_CREATED", `frame_products/${code}`, `Added frame ${code} (${newName})`);
    setSelectedProdId(id);
    setNewName("");
    setShowAdd(false);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-semibold text-[#232629]">
            Curated Catalogue ({products.length} Mouldings)
          </h1>
          <p className="mt-1 text-xs text-[#5C5852]">
            Edit moulding dimensions (mm), wholesale costs, retail prices, supplier assignments, and availability across all 33 real frames.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/catalogue/options"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#232629] bg-white px-4 py-2.5 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
          >
            <Sliders className="h-3.5 w-3.5" /> Mat &amp; Glass Options
          </Link>
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#232629] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3A3E42]"
          >
            <Plus className="h-3.5 w-3.5" /> Add New Frame
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={handleAddProduct}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-[#DDD4C7] bg-white p-5 sm:grid-cols-6"
        >
          <input
            type="text"
            required
            placeholder="Frame Name"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs sm:col-span-2"
          />
          <select
            value={newMaterial}
            onChange={(e) =>
              setNewMaterial(e.target.value as FrameProduct["material"])
            }
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
          >
            <option value="Wood">Wood</option>
            <option value="Metal">Metal</option>
            <option value="Ornate Hardwood">Ornate Hardwood</option>
          </select>
          <select
            value={newStyle}
            onChange={(e) => setNewStyle(e.target.value as FrameProduct["style"])}
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
          >
            <option value="Classic">Classic</option>
            <option value="Contemporary">Contemporary</option>
            <option value="Minimalist">Minimalist</option>
            <option value="Ornate">Ornate</option>
            <option value="Gallery">Gallery</option>
          </select>
          <input
            type="number"
            value={newBasePrice}
            onChange={(e) => setNewBasePrice(Number(e.target.value))}
            placeholder="A4 Retail (NGN)"
            className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs"
          />
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={newHex}
              onChange={(e) => setNewHex(e.target.value)}
              className="h-9 w-11 cursor-pointer rounded border border-[#DDD4C7]"
            />
            <button
              type="submit"
              className="flex-1 rounded-full bg-[#232629] py-2 text-xs font-semibold text-white"
            >
              Save
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Scrollable 33-Frame Selector */}
        <div className="space-y-3 lg:col-span-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6962]" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter by name or FYP-01..."
              className="w-full rounded-xl border border-[#DDD4C7] bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#232629]"
            />
          </div>

          <div className="max-h-[640px] space-y-2 overflow-y-auto pr-1">
            {filteredList.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedProdId(p.id)}
                className={cn(
                  "flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition",
                  selected?.id === p.id
                    ? "border-[#232629] bg-white shadow-sm ring-1 ring-[#232629]"
                    : "border-[#DDD4C7] bg-white/75 hover:bg-white",
                  p.status === "archived" && "opacity-55"
                )}
              >
                <div className="flex h-12 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#EAE7DF] p-0.5">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    loading="lazy"
                    className="h-full w-auto object-contain"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[10px] font-bold text-[#8C735B]">
                      {p.code}
                    </span>
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-[10px] font-semibold",
                        p.status === "active"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-stone-200 text-stone-700"
                      )}
                    >
                      {p.status}
                    </span>
                  </div>
                  <p className="truncate text-xs font-semibold text-[#232629]">
                    {p.name}
                  </p>
                  <p className="text-[11px] text-[#6E6962]">
                    {p.material} • {p.frameWidthMm}mm profile
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right Full Product & Variant Dimension/Margin Editor */}
        {selected && (
          <div className="space-y-5 lg:col-span-8">
            <div className="rounded-2xl border border-[#DDD4C7] bg-white p-6">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EFEAE2] pb-4">
                <div className="flex items-center gap-4">
                  <div className="flex h-20 w-16 items-center justify-center rounded-xl bg-[#EAE7DF] p-1.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selected.images[0]}
                      alt={selected.name}
                      className="h-full w-auto object-contain"
                    />
                  </div>
                  <div>
                    <span className="rounded-full bg-[#EFEAE2] px-2.5 py-0.5 text-[11px] font-bold text-[#8C735B]">
                      {selected.code}
                    </span>
                    <h2 className="mt-1 text-lg font-semibold text-[#232629]">
                      {selected.name}
                    </h2>
                    <p className="text-xs text-[#6E6962]">
                      Asset: <code>{selected.images[0]}</code>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {savedToast && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Updated
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      const nextStatus =
                        selected.status === "active" ? "archived" : "active";
                      patchProduct(selected.id, { status: nextStatus });
                      logAudit(
                        "PRODUCT_STATUS",
                        `frame_products/${selected.code}`,
                        `Set ${selected.code} status to ${nextStatus}`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-1.5 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
                  >
                    <Archive className="h-3.5 w-3.5" />
                    {selected.status === "active" ? "Archive Frame" : "Restore Active"}
                  </button>
                </div>
              </div>

              {/* Editable Frame Metadata & Moulding Dimensions */}
              <div className="mt-4 grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                <div>
                  <label className="block font-semibold text-[#4A4D50]">
                    Display Name
                  </label>
                  <input
                    type="text"
                    value={selected.name}
                    onChange={(e) =>
                      patchProduct(selected.id, { name: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#4A4D50]">
                    Moulding Width (mm)
                  </label>
                  <input
                    type="number"
                    value={selected.frameWidthMm}
                    onChange={(e) =>
                      patchProduct(selected.id, {
                        frameWidthMm: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#4A4D50]">
                    Moulding Depth (mm)
                  </label>
                  <input
                    type="number"
                    value={selected.frameDepthMm}
                    onChange={(e) =>
                      patchProduct(selected.id, {
                        frameDepthMm: Number(e.target.value),
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#4A4D50]">
                    Primary Workshop
                  </label>
                  <select
                    value={selected.primarySupplierId || ""}
                    onChange={(e) =>
                      patchProduct(selected.id, {
                        primarySupplierId: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#4A4D50]">
                    Backup Workshop
                  </label>
                  <select
                    value={selected.backupSupplierId || ""}
                    onChange={(e) =>
                      patchProduct(selected.id, {
                        backupSupplierId: e.target.value,
                      })
                    }
                    className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2"
                  >
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col justify-end gap-1.5">
                  <label className="flex items-center gap-2 font-medium">
                    <input
                      type="checkbox"
                      checked={selected.isFeatured}
                      onChange={(e) =>
                        patchProduct(selected.id, { isFeatured: e.target.checked })
                      }
                      className="accent-[#232629]"
                    />
                    Featured on Homepage
                  </label>
                  <label className="flex items-center gap-2 font-medium">
                    <input
                      type="checkbox"
                      checked={selected.allowEmptyFrame}
                      onChange={(e) =>
                        patchProduct(selected.id, {
                          allowEmptyFrame: e.target.checked,
                        })
                      }
                      className="accent-[#232629]"
                    />
                    Allow Empty Frame Purchase
                  </label>
                </div>
              </div>
            </div>

            {/* Editable Variants: Inner Dimensions, Vendor Cost, Selling Price, Stock Toggle */}
            <div className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white">
              <div className="border-b border-[#EFEAE2] px-6 py-3.5">
                <h3 className="text-sm font-semibold text-[#232629]">
                  Size Variants, Inner Dimensions (mm) &amp; Live Margin Table
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#EFEAE2] text-[#5C5852]">
                    <tr>
                      <th className="px-3 py-3 font-semibold">Size</th>
                      <th className="px-3 py-3 font-semibold">Inner W×H (mm)</th>
                      <th className="px-3 py-3 font-semibold">Vendor Cost</th>
                      <th className="px-3 py-3 font-semibold">Framed Retail</th>
                      <th className="px-3 py-3 font-semibold">Empty Frame</th>
                      <th className="px-3 py-3 font-semibold">Gross Margin</th>
                      <th className="px-3 py-3 text-right font-semibold">Stock</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EFEAE2]">
                    {selected.variants.map((v) => {
                      const margin = v.sellingPrice - v.costPrice;
                      const pct =
                        v.sellingPrice > 0
                          ? Math.round((margin / v.sellingPrice) * 100)
                          : 0;
                      const updateVariant = (patch: Partial<typeof v>) => {
                        patchProduct(selected.id, {
                          variants: selected.variants.map((item) =>
                            item.id === v.id ? { ...item, ...patch } : item
                          ),
                        });
                      };

                      return (
                        <tr key={v.id} className={cn(!v.isAvailable && "opacity-50")}>
                          <td className="px-3 py-2.5 font-semibold text-[#232629]">
                            {v.sizeLabel}
                          </td>
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                value={v.innerWidthMm}
                                onChange={(e) =>
                                  updateVariant({ innerWidthMm: Number(e.target.value) })
                                }
                                className="w-14 rounded border border-[#DDD4C7] bg-[#F9F7F3] px-1.5 py-1 text-[11px]"
                              />
                              <span>×</span>
                              <input
                                type="number"
                                value={v.innerHeightMm}
                                onChange={(e) =>
                                  updateVariant({ innerHeightMm: Number(e.target.value) })
                                }
                                className="w-14 rounded border border-[#DDD4C7] bg-[#F9F7F3] px-1.5 py-1 text-[11px]"
                              />
                            </div>
                          </td>
                          <td className="px-3 py-2.5">
                            <input
                              type="number"
                              value={v.costPrice}
                              onChange={(e) =>
                                updateVariant({ costPrice: Number(e.target.value) })
                              }
                              className="w-20 rounded border border-[#DDD4C7] bg-[#F9F7F3] px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-3 py-2.5">
                            <input
                              type="number"
                              value={v.sellingPrice}
                              onChange={(e) =>
                                updateVariant({ sellingPrice: Number(e.target.value) })
                              }
                              className="w-20 rounded border border-[#DDD4C7] bg-[#F9F7F3] px-2 py-1 text-xs font-semibold"
                            />
                          </td>
                          <td className="px-3 py-2.5">
                            <input
                              type="number"
                              value={v.emptyFramePrice}
                              onChange={(e) =>
                                updateVariant({ emptyFramePrice: Number(e.target.value) })
                              }
                              className="w-20 rounded border border-[#DDD4C7] bg-[#F9F7F3] px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="px-3 py-2.5 font-semibold text-emerald-700">
                            {formatNgn(margin)} ({pct}%)
                          </td>
                          <td className="px-3 py-2.5 text-right">
                            <input
                              type="checkbox"
                              checked={v.isAvailable}
                              onChange={(e) =>
                                updateVariant({ isAvailable: e.target.checked })
                              }
                              className="h-4 w-4 accent-[#232629]"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
