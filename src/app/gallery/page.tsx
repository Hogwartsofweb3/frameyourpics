"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { SlidersHorizontal, Sparkles } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { formatNgn } from "@/lib/utils";

const SIZES = ["5x7", "A5", "8x10", "A4", "11x14", "A3", "16x20", "A2"];
const MATERIALS = ["Wood", "Metal", "PVC"];
const STYLES = ["Classic", "Contemporary", "Minimalist", "Floating", "Gallery"];
const COLOURS = ["Natural Oak", "Walnut", "Black", "Gold", "White"];

export default function GalleryPage() {
  const { products } = useStore();
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedColours, setSelectedColours] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(150000);
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc">("featured");

  const toggle = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const filtered = useMemo(() => {
    const active = products.filter((p) => p.status === "active");
    const matches = active.filter((p) => {
      const lowest = Math.min(...p.variants.map((v) => v.sellingPrice));
      if (lowest > maxPrice) return false;
      if (selectedMaterials.length && !selectedMaterials.includes(p.material)) return false;
      if (selectedStyles.length && !selectedStyles.includes(p.style)) return false;
      if (selectedColours.length && !selectedColours.includes(p.colour)) return false;
      if (
        selectedSizes.length &&
        !p.variants.some((v) => selectedSizes.includes(v.sizeLabel))
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      return [...matches].sort(
        (a, b) =>
          Math.min(...a.variants.map((v) => v.sellingPrice)) -
          Math.min(...b.variants.map((v) => v.sellingPrice))
      );
    }
    if (sortBy === "price-desc") {
      return [...matches].sort(
        (a, b) =>
          Math.min(...b.variants.map((v) => v.sellingPrice)) -
          Math.min(...a.variants.map((v) => v.sellingPrice))
      );
    }
    return matches;
  }, [products, selectedSizes, selectedMaterials, selectedStyles, selectedColours, maxPrice, sortBy]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 border-b border-[#DDD4C7] pb-6 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-serif text-3xl font-semibold text-[#232629] sm:text-4xl">
              Curated Collection
            </h1>
            <p className="mt-1 text-sm text-[#5C5852]">
              Hand-vetted frames available as custom framed prints or empty frames.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-[#DDD4C7] bg-white px-3.5 py-2 text-sm text-[#232629] outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Filter Sidebar (Mockup #2) */}
          <aside className="space-y-6 lg:col-span-3">
            <div className="rounded-2xl border border-[#DDD4C7] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#232629]">
                  <SlidersHorizontal className="h-4 w-4 text-[#8C735B]" />
                  Filter &amp; Refine
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedSizes([]);
                    setSelectedMaterials([]);
                    setSelectedStyles([]);
                    setSelectedColours([]);
                    setMaxPrice(150000);
                  }}
                  className="text-xs text-[#8C735B] underline"
                >
                  Reset
                </button>
              </div>

              {/* Size */}
              <div className="mt-5 border-t border-[#EFEAE2] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                  Size
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {SIZES.map((s) => (
                    <label
                      key={s}
                      className="flex cursor-pointer items-center gap-2 text-xs text-[#4A4D50]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedSizes.includes(s)}
                        onChange={() => toggle(selectedSizes, setSelectedSizes, s)}
                        className="rounded border-[#CFC5B6] accent-[#232629]"
                      />
                      {s}
                    </label>
                  ))}
                </div>
              </div>

              {/* Material */}
              <div className="mt-5 border-t border-[#EFEAE2] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                  Material
                </h3>
                <div className="mt-2.5 space-y-2">
                  {MATERIALS.map((m) => (
                    <label
                      key={m}
                      className="flex cursor-pointer items-center gap-2 text-xs text-[#4A4D50]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedMaterials.includes(m)}
                        onChange={() => toggle(selectedMaterials, setSelectedMaterials, m)}
                        className="rounded border-[#CFC5B6] accent-[#232629]"
                      />
                      {m}
                    </label>
                  ))}
                </div>
              </div>

              {/* Style */}
              <div className="mt-5 border-t border-[#EFEAE2] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                  Style
                </h3>
                <div className="mt-2.5 space-y-2">
                  {STYLES.map((st) => (
                    <label
                      key={st}
                      className="flex cursor-pointer items-center gap-2 text-xs text-[#4A4D50]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedStyles.includes(st)}
                        onChange={() => toggle(selectedStyles, setSelectedStyles, st)}
                        className="rounded border-[#CFC5B6] accent-[#232629]"
                      />
                      {st}
                    </label>
                  ))}
                </div>
              </div>

              {/* Colour */}
              <div className="mt-5 border-t border-[#EFEAE2] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                  Colour
                </h3>
                <div className="mt-2.5 space-y-2">
                  {COLOURS.map((c) => (
                    <label
                      key={c}
                      className="flex cursor-pointer items-center gap-2 text-xs text-[#4A4D50]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedColours.includes(c)}
                        onChange={() => toggle(selectedColours, setSelectedColours, c)}
                        className="rounded border-[#CFC5B6] accent-[#232629]"
                      />
                      {c}
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="mt-5 border-t border-[#EFEAE2] pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                    Max Starting Price
                  </h3>
                  <span className="text-xs font-semibold text-[#232629]">
                    {formatNgn(maxPrice)}
                  </span>
                </div>
                <input
                  type="range"
                  min={20000}
                  max={150000}
                  step={5000}
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="mt-3 w-full accent-[#232629]"
                />
              </div>
            </div>
          </aside>

          {/* Product Grid */}
          <div className="lg:col-span-9">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((product) => {
                const lowest = Math.min(...product.variants.map((v) => v.sellingPrice));
                return (
                  <div
                    key={product.id}
                    className="group overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white transition hover:shadow-md"
                  >
                    <div className="relative aspect-square overflow-hidden bg-[#EFEAE2] p-7">
                      <Link href={`/gallery/${product.slug}`} className="block h-full w-full">
                        <div
                          className="mx-auto flex h-full w-4/5 items-center justify-center bg-[#F5F1E8] p-3 shadow-lg transition duration-300 group-hover:scale-[1.03]"
                          style={{ border: `11px solid ${product.colourHex}` }}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={product.images[0]}
                            alt={product.name}
                            className="h-full w-full object-cover"
                          />
                        </div>
                      </Link>

                      <Link
                        href={`/studio?frame=${product.slug}`}
                        className="absolute bottom-4 left-1/2 -translate-x-1/2 inline-flex items-center gap-1.5 rounded-full bg-[#232629]/90 px-4 py-1.5 text-xs font-medium text-white opacity-0 shadow-md transition group-hover:opacity-100"
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                        Customize
                      </Link>
                    </div>

                    <div className="p-4">
                      <Link href={`/gallery/${product.slug}`}>
                        <h3 className="text-sm font-semibold text-[#232629] hover:text-[#8C735B]">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="mt-0.5 text-xs text-[#6E6962]">
                        {product.material} • {product.style} • {product.variants.length} sizes
                      </p>
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-sm font-semibold text-[#232629]">
                          From {formatNgn(lowest)}
                        </span>
                        <Link
                          href={`/studio?frame=${product.slug}`}
                          className="text-xs font-medium text-[#232629] underline underline-offset-4"
                        >
                          Frame Photo
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {filtered.length === 0 && (
              <div className="rounded-2xl border border-[#DDD4C7] bg-white p-12 text-center">
                <p className="text-sm font-medium text-[#232629]">
                  No frames match your current filter selection.
                </p>
                <p className="mt-1 text-xs text-[#6E6962]">
                  Try expanding your price range or clearing a material/colour filter.
                </p>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
