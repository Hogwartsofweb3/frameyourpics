"use client";

import dynamic from "next/dynamic";
import { useRouter, useSearchParams } from "next/navigation";
import React, { Suspense, useRef, useState } from "react";
import {
  Upload,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Home,
  Bookmark,
  ShoppingCart,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  Layers,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { useStore } from "@/context/store-context";
import { calculateEffectiveDpi, cn, formatNgn } from "@/lib/utils";
import type { FrameCanvasHandle } from "@/components/studio/frame-canvas";

const FrameCanvas = dynamic(
  () => import("@/components/studio/frame-canvas").then((m) => m.FrameCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[380px] w-full items-center justify-center rounded-xl bg-[#181A1D] text-xs text-white/60">
        Initializing Virtual Frame Studio...
      </div>
    ),
  }
);

const DEMO_PHOTOS = [
  {
    label: "Family Portrait",
    url: "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1800&q=85",
    w: 3600,
    h: 4500,
  },
  {
    label: "Mountain Lake",
    url: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1800&q=85",
    w: 4200,
    h: 2800,
  },
];

function StudioInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    products,
    matOptions,
    glassOptions,
    settings,
    addToCart,
    addSavedPhoto,
    saveDesign,
  } = useStore();
  const canvasRef = useRef<FrameCanvasHandle>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeProducts = products.filter((p) => p.status === "active");
  const availMats = matOptions.filter((m) => m.isAvailable);
  const availGlass = glassOptions.filter((g) => g.isAvailable);

  const initialFrameSlug = searchParams.get("frame");
  const initialSize = searchParams.get("size");

  const defaultProduct =
    activeProducts.find((p) => p.slug === initialFrameSlug) ||
    activeProducts[3] ||
    activeProducts[0];
  const defaultVariant =
    defaultProduct.variants.find((v) => v.sizeLabel === (initialSize || "A3")) ||
    defaultProduct.variants[0];

  const [photoUrl, setPhotoUrl] = useState<string | null>(DEMO_PHOTOS[0].url);
  const [photoFilename, setPhotoFilename] = useState<string>("family_portrait_sample.jpg");
  const [photoDims, setPhotoDims] = useState({ w: DEMO_PHOTOS[0].w, h: DEMO_PHOTOS[0].h });
  const [uploadStatus, setUploadStatus] = useState<string>("");

  const [productId, setProductId] = useState(defaultProduct.id);
  const [variantId, setVariantId] = useState(defaultVariant.id);
  const [matId, setMatId] = useState(availMats[1]?.id || availMats[0]?.id || "mat-cream");
  const [matWidthMm, setMatWidthMm] = useState(50);
  const [glassId, setGlassId] = useState(availGlass[0]?.id || "glass-standard");

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [roomMode, setRoomMode] = useState(false);
  const [photoRealMode, setPhotoRealMode] = useState(true);
  const [mobileTab, setMobileTab] = useState<"frame" | "size" | "mat">("frame");
  const [styleFilter, setStyleFilter] = useState<string>("All");
  const [savedToast, setSavedToast] = useState(false);

  const product =
    activeProducts.find((p) => p.id === productId) || activeProducts[0];
  const variant =
    product.variants.find((v) => v.id === variantId && v.isAvailable) ||
    product.variants.find((v) => v.sizeLabel === "A3" && v.isAvailable) ||
    product.variants[0];
  const mat = availMats.find((m) => m.id === matId) || availMats[0];
  const glass = availGlass.find((g) => g.id === glassId) || availGlass[0];

  const effectiveMatWidth = mat?.id === "mat-none" ? 0 : matWidthMm;
  const dpiInfo = calculateEffectiveDpi(
    photoDims.w,
    photoDims.h,
    variant.innerWidthMm,
    variant.innerHeightMm,
    zoom
  );

  const unitPrice =
    variant.sellingPrice +
    (effectiveMatWidth > 0 ? mat?.sellingPrice || 0 : 0) +
    (glass?.sellingPrice || 0);

  const blockedByLowDpi = settings.lowDpiBlockCheckout && dpiInfo.rating === "low";

  const filteredFrames =
    styleFilter === "All"
      ? activeProducts
      : activeProducts.filter((p) => p.style === styleFilter);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setUploadStatus("File exceeds 50 MB limit. Please choose a smaller image.");
      return;
    }

    setUploadStatus("Preparing preview & checking print DPI...");
    const objectUrl = URL.createObjectURL(file);

    const probe = new window.Image();
    probe.onload = () => {
      setPhotoDims({ w: probe.naturalWidth, h: probe.naturalHeight });
      setPhotoUrl(objectUrl);
      setPhotoFilename(file.name);
      setZoom(1);
      setRotation(0);
      setOffset({ x: 0, y: 0 });

      addSavedPhoto({
        id: `ph-${Date.now()}`,
        storageKey: `originals/local/${file.name}`,
        previewUrl: objectUrl,
        originalFilename: file.name,
        widthPx: probe.naturalWidth,
        heightPx: probe.naturalHeight,
        mimeType: file.type || "image/jpeg",
        fileSizeBytes: file.size,
        createdAt: new Date().toISOString(),
      });

      setUploadStatus(`Loaded ${file.name} (${probe.naturalWidth} × ${probe.naturalHeight} px)`);
    };
    probe.src = objectUrl;

    try {
      const res = await fetch("/api/storage/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type || "image/jpeg",
          fileSizeBytes: file.size,
          folder: "originals",
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (!data.isMock && data.uploadUrl) {
          await fetch(data.uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": file.type || "image/jpeg" },
            body: file,
          });
          setUploadStatus(`Secured in private R2 storage • ${file.name}`);
        }
      }
    } catch {
      // Local preview continues working seamlessly
    }
  }

  function buildDesignSnapshot() {
    const previewDataUrl = canvasRef.current?.exportPreviewDataUrl() || undefined;
    return {
      id: `des-${Date.now()}`,
      photoUrl,
      photoFilename,
      photoWidthPx: photoDims.w,
      photoHeightPx: photoDims.h,
      productId: product.id,
      productSlug: product.slug,
      productName: `${product.name} (${product.code})`,
      frameImageUrl: product.images[0],
      frameColorHex: product.colourHex,
      variantId: variant.id,
      sizeLabel: variant.sizeLabel,
      innerWidthMm: variant.innerWidthMm,
      innerHeightMm: variant.innerHeightMm,
      matId: effectiveMatWidth > 0 ? mat.id : null,
      matName: effectiveMatWidth > 0 ? `${mat.name} (${effectiveMatWidth}mm)` : "No Mat",
      matColorHex: mat.colourHex,
      matWidthMm: effectiveMatWidth,
      glassId: glass.id,
      glassName: glass.name,
      isEmptyFrame: false,
      crop: { x: offset.x, y: offset.y, scale: zoom, rotation },
      effectiveDpi: dpiInfo.dpi,
      unitPrice,
      previewDataUrl,
      createdAt: new Date().toISOString(),
    };
  }

  function handleSaveDesign() {
    saveDesign(buildDesignSnapshot());
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  }

  function handleAddToCart() {
    if (blockedByLowDpi) return;
    const design = buildDesignSnapshot();
    saveDesign(design);
    addToCart(design, 1);
    router.push("/cart");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3] pb-20 text-[#232629] lg:bg-[#141619] lg:pb-0 lg:text-white">
      <Navbar />

      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left / Top Interactive Canvas */}
        <section className="flex flex-col justify-between bg-[#181A1D] p-3 text-white sm:p-6 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full bg-[#D97742] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#c56734]"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Photo
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                onChange={handleFileSelect}
                className="hidden"
              />
              {DEMO_PHOTOS.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => {
                    setPhotoUrl(sample.url);
                    setPhotoFilename(`${sample.label.toLowerCase().replace(" ", "_")}.jpg`);
                    setPhotoDims({ w: sample.w, h: sample.h });
                    setZoom(1);
                    setOffset({ x: 0, y: 0 });
                    setRotation(0);
                  }}
                  className="hidden rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] text-white/80 hover:bg-white/10 sm:inline-flex"
                >
                  <Sparkles className="mr-1 h-3 w-3 text-amber-400" />
                  {sample.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              {uploadStatus && (
                <span className="hidden text-[11px] text-white/65 xl:inline">
                  {uploadStatus}
                </span>
              )}
              <button
                type="button"
                onClick={() => setPhotoRealMode((v) => !v)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition",
                  photoRealMode
                    ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                    : "border-white/15 bg-white/5 text-white/75"
                )}
              >
                <Layers className="h-3 w-3" />
                {photoRealMode ? "Real Moulding Photo" : "Proportional mm View"}
              </button>
            </div>
          </div>

          {/* Konva Canvas */}
          <div className="my-3 flex flex-1 items-center justify-center">
            <FrameCanvas
              ref={canvasRef}
              photoUrl={photoUrl}
              frameImageUrl={product.images[0]}
              aperture={product.aperture}
              photoRealMode={photoRealMode}
              innerWidthMm={variant.innerWidthMm}
              innerHeightMm={variant.innerHeightMm}
              frameWidthMm={product.frameWidthMm}
              frameColorHex={product.colourHex}
              matWidthMm={effectiveMatWidth}
              matColorHex={mat?.colourHex || "#F5F1E8"}
              matId={mat?.id || "mat-cream"}
              isAntiGlare={Boolean(glass?.isAntiGlare)}
              roomMode={roomMode}
              zoom={zoom}
              rotation={rotation}
              offsetX={offset.x}
              offsetY={offset.y}
              onDragOffsetChange={(x, y) => setOffset({ x, y })}
            />
          </div>

          {/* Canvas Action Bar */}
          <div className="mx-auto flex flex-wrap items-center justify-center gap-1.5 rounded-2xl border border-white/10 bg-[#202327] px-2.5 py-2 text-xs">
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-white/85 hover:bg-white/10"
            >
              <RotateCw className="h-3.5 w-3.5" /> Rotate
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, +(z - 0.15).toFixed(2)))}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-white/85 hover:bg-white/10"
            >
              <ZoomOut className="h-3.5 w-3.5" /> -
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.15).toFixed(2)))}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-white/85 hover:bg-white/10"
            >
              <ZoomIn className="h-3.5 w-3.5" /> +
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setRotation(0);
                setOffset({ x: 0, y: 0 });
              }}
              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-white/85 hover:bg-white/10"
            >
              <Maximize2 className="h-3.5 w-3.5" /> Center
            </button>
            <button
              type="button"
              onClick={() => setRoomMode((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition",
                roomMode
                  ? "bg-[#C7A47A] font-semibold text-[#181A1D]"
                  : "text-white/85 hover:bg-white/10"
              )}
            >
              <Home className="h-3.5 w-3.5" /> {roomMode ? "Wall: ON" : "Wall"}
            </button>
          </div>
        </section>

        {/* Right / Mobile Bottom-Sheet Configurator (Mockup #8 Light on Mobile, Dark on Desktop) */}
        <aside className="flex flex-col justify-between bg-[#F9F7F3] p-5 text-[#232629] lg:col-span-4 lg:border-l lg:border-white/10 lg:bg-[#202327] lg:p-6 lg:text-white">
          <div className="space-y-5">
            {/* Mobile Bottom-Sheet Tab Switcher */}
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-[#EFEAE2] p-1 lg:hidden">
              {[
                { key: "frame", label: `Frames (${activeProducts.length})` },
                { key: "size", label: `Size (${variant.sizeLabel})` },
                { key: "mat", label: "Mat & Glass" },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setMobileTab(t.key as typeof mobileTab)}
                  className={cn(
                    "rounded-lg py-2 text-xs font-semibold transition",
                    mobileTab === t.key
                      ? "bg-[#232629] text-white shadow-xs"
                      : "text-[#5C5852]"
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="hidden lg:block">
              <h1 className="text-lg font-semibold">
                {product.name}{" "}
                <span className="text-xs font-normal text-white/55">
                  ({product.code})
                </span>
              </h1>
              <p className="text-xs text-white/55">
                Drag your photo inside the frame to adjust crop position.
              </p>
            </div>

            {/* 1. Size Selector */}
            <div className={cn(mobileTab !== "size" && "hidden lg:block")}>
              <label className="block text-xs font-semibold lg:text-white/80">
                1. Choose Your Size
              </label>
              <select
                value={variant.id}
                onChange={(e) => setVariantId(e.target.value)}
                className="mt-2 w-full rounded-xl border border-[#DDD4C7] bg-white px-3.5 py-2.5 text-xs text-[#232629] outline-none lg:border-white/15 lg:bg-[#181A1D] lg:text-white"
              >
                {product.variants
                  .filter((v) => v.isAvailable)
                  .map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.sizeLabel} ({v.innerWidthMm} × {v.innerHeightMm} mm) —{" "}
                      {formatNgn(v.sellingPrice)}
                    </option>
                  ))}
              </select>
            </div>

            {/* 2. All 33 Real Frame Swatches */}
            <div className={cn(mobileTab !== "frame" && "hidden lg:block")}>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold lg:text-white/80">
                  2. Frame Moulding ({filteredFrames.length})
                </label>
                <select
                  value={styleFilter}
                  onChange={(e) => setStyleFilter(e.target.value)}
                  className="rounded-lg border border-[#DDD4C7] bg-white px-2 py-1 text-[11px] text-[#232629] lg:border-white/15 lg:bg-[#181A1D] lg:text-white"
                >
                  <option value="All">All Styles</option>
                  <option value="Classic">Classic</option>
                  <option value="Contemporary">Contemporary</option>
                  <option value="Minimalist">Minimalist</option>
                  <option value="Ornate">Ornate Baroque</option>
                  <option value="Gallery">Gallery</option>
                  <option value="Panoramic">Panoramic</option>
                </select>
              </div>

              <div className="mt-2.5 grid max-h-60 grid-cols-3 gap-2 overflow-y-auto pr-1">
                {filteredFrames.map((p) => {
                  const active = p.id === product.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setProductId(p.id);
                        const matching = p.variants.find(
                          (v) => v.sizeLabel === variant.sizeLabel && v.isAvailable
                        );
                        setVariantId(matching ? matching.id : p.variants[0].id);
                      }}
                      className={cn(
                        "rounded-xl border p-2 text-left transition",
                        active
                          ? "border-[#D97742] bg-[#EFEAE2] ring-1 ring-[#D97742] lg:bg-white/10"
                          : "border-[#DDD4C7] bg-white hover:border-[#8C735B] lg:border-white/10 lg:bg-[#181A1D] lg:hover:border-white/25"
                      )}
                    >
                      <div className="flex h-14 w-full items-center justify-center overflow-hidden rounded-md bg-[#EAE7DF] p-1">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.images[0]}
                          alt={p.name}
                          loading="lazy"
                          className="h-full w-auto object-contain"
                        />
                      </div>
                      <p className="mt-1 truncate text-[10px] font-semibold lg:text-white/90">
                        {p.code} • {p.name}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3 & 4. Mat Board & Glass */}
            <div className={cn("space-y-4", mobileTab !== "mat" && "hidden lg:block")}>
              <div>
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold lg:text-white/80">
                    3. Mat Board
                  </label>
                  <span className="text-xs font-semibold text-[#D97742]">
                    {effectiveMatWidth > 0 ? `${effectiveMatWidth} mm` : "No Mat"}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={80}
                  step={10}
                  value={effectiveMatWidth}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setMatWidthMm(val);
                    if (val === 0) setMatId("mat-none");
                    else if (matId === "mat-none") setMatId("mat-cream");
                  }}
                  className="mt-2 w-full accent-[#D97742]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {availMats.map((m) => {
                    const active = m.id === mat?.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => {
                          setMatId(m.id);
                          if (m.id === "mat-none") setMatWidthMm(0);
                          else if (matWidthMm === 0) setMatWidthMm(50);
                        }}
                        className={cn(
                          "flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px]",
                          active
                            ? "border-[#D97742] bg-[#232629] text-white lg:bg-white/15"
                            : "border-[#DDD4C7] bg-white text-[#232629] lg:border-white/10 lg:bg-[#181A1D] lg:text-white/75"
                        )}
                      >
                        {m.id !== "mat-none" && (
                          <span
                            className="h-3 w-3 rounded-sm border border-black/20"
                            style={{ backgroundColor: m.colourHex }}
                          />
                        )}
                        {m.colourName}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold lg:text-white/80">
                  4. Glass Type
                </label>
                <div className="mt-2 space-y-2">
                  {availGlass.map((g) => (
                    <label
                      key={g.id}
                      className={cn(
                        "flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2 text-xs",
                        glass?.id === g.id
                          ? "border-[#D97742] bg-[#EFEAE2] lg:bg-white/10 lg:text-white"
                          : "border-[#DDD4C7] bg-white lg:border-white/10 lg:bg-[#181A1D] lg:text-white/75"
                      )}
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="radio"
                          name="studio-glass"
                          checked={glass?.id === g.id}
                          onChange={() => setGlassId(g.id)}
                          className="accent-[#D97742]"
                        />
                        {g.name}
                      </span>
                      <span className="text-[11px] opacity-75">
                        {g.sellingPrice > 0 ? `+${formatNgn(g.sellingPrice)}` : "Included"}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* DPI Meter + Desktop Checkout Footer */}
          <div className="mt-5 border-t border-[#DDD4C7] pt-4 lg:border-white/10">
            <div
              className={cn(
                "flex items-start gap-2 rounded-xl px-3 py-2 text-xs",
                dpiInfo.rating === "excellent" &&
                  "bg-emerald-600/15 text-emerald-800 lg:text-emerald-300",
                dpiInfo.rating === "good" &&
                  "bg-teal-600/15 text-teal-800 lg:text-teal-300",
                dpiInfo.rating === "fair" &&
                  "bg-amber-500/15 text-amber-800 lg:text-amber-300",
                dpiInfo.rating === "low" &&
                  "bg-red-500/15 text-red-800 lg:text-red-300"
              )}
            >
              {dpiInfo.rating === "low" ? (
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              ) : (
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
              )}
              <div>
                <p className="font-semibold">Print Quality: {dpiInfo.label}</p>
                <p className="text-[11px] opacity-85">{dpiInfo.message}</p>
              </div>
            </div>

            <div className="mt-4 hidden items-end justify-between lg:flex">
              <div>
                <p className="text-[11px] text-white/55">
                  Ready in {product.leadTimeDays}–{product.leadTimeDays + 2} days
                </p>
                <p className="text-xs text-white/75">Total Frame &amp; Print</p>
              </div>
              <p className="text-2xl font-bold text-white">{formatNgn(unitPrice)}</p>
            </div>

            <div className="mt-4 hidden gap-2 lg:flex">
              <button
                type="button"
                onClick={handleSaveDesign}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-xs font-semibold text-white hover:bg-white/10"
              >
                <Bookmark className="h-3.5 w-3.5" />
                {savedToast ? "Saved!" : "Save"}
              </button>
              <button
                type="button"
                disabled={blockedByLowDpi}
                onClick={handleAddToCart}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D97742] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c56734] disabled:opacity-50"
              >
                <ShoppingCart className="h-4 w-4" />
                {blockedByLowDpi ? "Resolution Too Low" : "Add to Cart"}
              </button>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile Sticky Bottom Checkout Bar (Mockup #8) */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between border-t border-[#DDD4C7] bg-white px-4 py-3 shadow-lg lg:hidden">
        <div>
          <p className="text-[11px] text-[#6E6962]">
            {product.code} • {variant.sizeLabel}
          </p>
          <p className="text-base font-bold text-[#232629]">{formatNgn(unitPrice)}</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveDesign}
            className="rounded-full border border-[#DDD4C7] px-3.5 py-2.5 text-xs font-semibold text-[#232629]"
          >
            {savedToast ? "Saved" : "Save"}
          </button>
          <button
            type="button"
            disabled={blockedByLowDpi}
            onClick={handleAddToCart}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#232629] px-5 py-2.5 text-xs font-semibold text-white disabled:opacity-50"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  );
}

export default function StudioPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#141619]" />}>
      <StudioInner />
    </Suspense>
  );
}
