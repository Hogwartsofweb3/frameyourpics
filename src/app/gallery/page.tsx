"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import {
  Eye,
  Image as ImageIcon,
  Search,
  SlidersHorizontal,
  Upload,
  X,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { uploadCustomerHdPhoto } from "@/lib/hd-upload";
import { cn, formatNgn } from "@/lib/utils";

const SIZES = ["5x7", "A5", "8x10", "A4", "11x14", "A3", "16x20", "A2", "10x24", "12x36"];
const MATERIALS = ["Wood", "Metal", "Ornate Hardwood"];
const STYLES = ["Classic", "Contemporary", "Minimalist", "Ornate", "Gallery", "Panoramic"];
const COLOURS = [
  "Black",
  "White",
  "Gold",
  "Walnut",
  "Mahogany",
  "Bronze",
  "Green",
  "Natural Oak",
  "Burgundy",
  "Pewter",
];

const SAMPLE_ART_URL =
  "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=75";

export default function GalleryPage() {
  const { products, activePhoto, setActivePhoto, addSavedPhoto } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSizes, setSelectedSizes] = useState<string[]>([]);
  const [selectedMaterials, setSelectedMaterials] = useState<string[]>([]);
  const [selectedStyles, setSelectedStyles] = useState<string[]>([]);
  const [selectedColours, setSelectedColours] = useState<string[]>([]);
  const [maxPrice, setMaxPrice] = useState<number>(150000);
  const [sortBy, setSortBy] = useState<"featured" | "code" | "price-asc" | "price-desc">(
    "featured"
  );
  const [showSampleArt, setShowSampleArt] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const activeFilterCount =
    selectedSizes.length +
    selectedMaterials.length +
    selectedStyles.length +
    selectedColours.length +
    (maxPrice < 150000 ? 1 : 0);

  const toggle = (list: string[], setList: (v: string[]) => void, item: string) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  async function handleQuickUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const asset = await uploadCustomerHdPhoto(file);
      addSavedPhoto(asset);
    } finally {
      setUploading(false);
    }
  }

  const filtered = useMemo(() => {
    const active = products.filter((p) => p.status === "active");
    const matches = active.filter((p) => {
      if (
        searchQuery &&
        !p.name.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !p.code.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !p.colour.toLowerCase().includes(searchQuery.toLowerCase())
      ) {
        return false;
      }
      const lowest = Math.min(...p.variants.map((v) => v.sellingPrice));
      if (lowest > maxPrice) return false;
      if (selectedMaterials.length && !selectedMaterials.includes(p.material)) return false;
      if (selectedStyles.length && !selectedStyles.includes(p.style)) return false;
      if (selectedColours.length && !selectedColours.includes(p.colour)) return false;
      if (
        selectedSizes.length &&
        !p.variants.some((v) => selectedSizes.includes(v.sizeLabel) && v.isAvailable)
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === "code") {
      return [...matches].sort((a, b) => a.code.localeCompare(b.code));
    }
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
    return [...matches].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
  }, [
    products,
    searchQuery,
    selectedSizes,
    selectedMaterials,
    selectedStyles,
    selectedColours,
    maxPrice,
    sortBy,
  ]);

  const previewOverlayUrl = activePhoto?.previewUrl || (showSampleArt ? SAMPLE_ART_URL : null);

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {/* Instant "Try Your Photo Across Frames" Banner */}
        <div className="mb-6 flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#DDD4C7] bg-[#EFEAE2] p-4 sm:mb-8 sm:flex-row sm:items-center sm:rounded-3xl sm:px-7 sm:py-5">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#232629] sm:text-3xl">
              Shop Frames
            </h1>
            <p className="mt-1 text-xs text-[#5C5852] sm:text-sm">
              {activePhoto
                ? `Showing your uploaded photo (${activePhoto.originalFilename}) live inside every frame below. Click any frame to customize & order.`
                : "Select any frame to upload your photo and preview it live — or upload once here to see your photo across our frames."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              onChange={handleQuickUpload}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#232629] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#3A3E42]"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploading
                ? "Loading HD..."
                : activePhoto
                  ? "Change My Photo"
                  : "Try My Photo in All Frames"}
            </button>
            {activePhoto && (
              <button
                type="button"
                onClick={() => setActivePhoto(null)}
                className="inline-flex items-center gap-1 rounded-full border border-[#CFC5B6] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#5C5852] hover:text-red-700"
              >
                <X className="h-3.5 w-3.5" /> Clear
              </button>
            )}
          </div>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DDD4C7] pb-5">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E6962]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search frame name or colour..."
              className="w-full rounded-xl border border-[#DDD4C7] bg-white py-2 pl-9 pr-3 text-xs outline-none focus:border-[#232629]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDD4C7] bg-white px-3 py-2 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2] lg:hidden"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#8C735B]" />
              Filters
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-[#232629] px-1.5 py-0.5 text-[10px] text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
            {!activePhoto && (
              <button
                type="button"
                onClick={() => setShowSampleArt((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition",
                  showSampleArt
                    ? "border-[#232629] bg-[#232629] text-white"
                    : "border-[#DDD4C7] bg-white text-[#232629] hover:bg-[#EFEAE2]"
                )}
              >
                {showSampleArt ? (
                  <>
                    <Eye className="h-3.5 w-3.5" /> Empty Frame View
                  </>
                ) : (
                  <>
                    <ImageIcon className="h-3.5 w-3.5 text-[#8C735B]" /> Preview Sample Art
                  </>
                )}
              </button>
            )}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="rounded-xl border border-[#DDD4C7] bg-white px-3.5 py-2 text-xs font-medium text-[#232629] outline-none"
            >
              <option value="featured">Featured First</option>
              <option value="code">Catalog Order</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:mt-8 lg:grid-cols-12 lg:gap-8">
          {/* Left Filter Sidebar (collapsible on mobile so frames appear immediately) */}
          <aside className={cn("space-y-6 lg:col-span-3", mobileFiltersOpen ? "block" : "hidden lg:block")}>
            <div className="rounded-2xl border border-[#DDD4C7] bg-white p-5">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-sm font-semibold text-[#232629]">
                  <SlidersHorizontal className="h-4 w-4 text-[#8C735B]" />
                  Filter &amp; Refine
                </h2>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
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

              {/* Colour */}
              <div className="mt-5 border-t border-[#EFEAE2] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                  Colour &amp; Finish
                </h3>
                <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-2">
                  {COLOURS.map((c) => (
                    <label
                      key={c}
                      className="flex cursor-pointer items-center gap-1.5 text-xs text-[#4A4D50]"
                    >
                      <input
                        type="checkbox"
                        checked={selectedColours.includes(c)}
                        onChange={() => toggle(selectedColours, setSelectedColours, c)}
                        className="shrink-0 rounded border-[#CFC5B6] accent-[#232629]"
                      />
                      <span className="whitespace-nowrap">{c}</span>
                    </label>
                  ))}
                </div>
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

          {/* Frame Product Grid (2-col on mobile, 3-col on desktop) */}
          <div className="lg:col-span-9">
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 lg:gap-6">
              {filtered.map((product) => {
                const availVariants = product.variants.filter((v) => v.isAvailable);
                const lowest = Math.min(
                  ...(availVariants.length ? availVariants : product.variants).map(
                    (v) => v.sellingPrice
                  )
                );
                const ap = product.aperture;

                return (
                  <Link
                    key={product.id}
                    href={`/gallery/${product.slug}`}
                    className="group flex flex-col overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white transition hover:shadow-md"
                  >
                    <div className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#EAE7DF] p-4 pt-9">
                      <span className="absolute left-3 top-2.5 z-10 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#5C5852] shadow-xs backdrop-blur">
                        {product.code}
                      </span>

                      <div
                        className="relative max-h-full max-w-full overflow-hidden"
                        style={{
                          aspectRatio: ap ? String(ap.imgAspect) : "3 / 4",
                          height: ap && ap.imgAspect > 1.2 ? "auto" : "100%",
                          width: ap && ap.imgAspect > 1.2 ? "100%" : "auto",
                        }}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          loading="lazy"
                          decoding="async"
                          className="block h-full w-full object-fill transition duration-300 group-hover:scale-[1.02]"
                        />
                        {previewOverlayUrl && ap && (
                          <div
                            className="pointer-events-none absolute overflow-hidden shadow-inner"
                            style={{
                              left: `${ap.x * 100}%`,
                              top: `${ap.y * 100}%`,
                              width: `${ap.w * 100}%`,
                              height: `${ap.h * 100}%`,
                            }}
                          >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={previewOverlayUrl}
                              alt=""
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        )}
                      </div>

                      <span className="absolute bottom-3 left-1/2 z-10 -translate-x-1/2 inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#232629]/95 px-4 py-1.5 text-xs font-semibold text-white opacity-0 shadow-md transition group-hover:opacity-100">
                        <Upload className="h-3.5 w-3.5 text-[#D97742]" />
                        {activePhoto ? "Order With My Photo" : "Upload & Preview"}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
                      <div>
                        <h3 className="text-xs font-semibold text-[#232629] group-hover:text-[#8C735B] sm:text-sm">
                          {product.name}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[#6E6962] sm:text-xs">
                          {product.material} • {product.style}
                        </p>
                      </div>
                      <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 border-t border-[#F2EDE4] pt-2.5 sm:mt-3 sm:gap-2 sm:pt-3">
                        <span className="whitespace-nowrap text-xs font-semibold text-[#232629] sm:text-sm">
                          From {formatNgn(lowest)}
                        </span>
                        <span className="whitespace-nowrap text-[11px] font-semibold text-[#8C735B] group-hover:text-[#232629] sm:text-xs">
                          {activePhoto ? "Select →" : "Try Photo →"}
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {filtered.length === 0 && (
              <div className="rounded-2xl border border-[#DDD4C7] bg-white p-12 text-center">
                <p className="text-sm font-medium text-[#232629]">
                  No frames match your current filter selection.
                </p>
                <p className="mt-1 text-xs text-[#6E6962]">
                  Try clearing a style/colour filter or expanding your max price.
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
