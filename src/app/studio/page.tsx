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
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { useStore } from "@/context/store-context";
import { GLASS_OPTIONS, MAT_OPTIONS } from "@/lib/mock-data";
import { calculateEffectiveDpi, cn, formatNgn } from "@/lib/utils";
import type { FrameCanvasHandle } from "@/components/studio/frame-canvas";

const FrameCanvas = dynamic(
  () => import("@/components/studio/frame-canvas").then((m) => m.FrameCanvas),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[420px] w-full items-center justify-center rounded-xl bg-[#181A1D] text-xs text-white/60">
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
  const { products, addToCart, addSavedPhoto, saveDesign } = useStore();
  const canvasRef = useRef<FrameCanvasHandle>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initialFrameSlug = searchParams.get("frame");
  const initialSize = searchParams.get("size");

  const defaultProduct =
    products.find((p) => p.slug === initialFrameSlug) || products[1] || products[0];
  const defaultVariant =
    defaultProduct.variants.find((v) => v.sizeLabel === (initialSize || "A3")) ||
    defaultProduct.variants[0];

  const [photoUrl, setPhotoUrl] = useState<string | null>(DEMO_PHOTOS[1].url);
  const [photoFilename, setPhotoFilename] = useState<string>("mountain_lake_sample.jpg");
  const [photoDims, setPhotoDims] = useState({ w: DEMO_PHOTOS[1].w, h: DEMO_PHOTOS[1].h });
  const [uploadStatus, setUploadStatus] = useState<string>("");

  const [productId, setProductId] = useState(defaultProduct.id);
  const [variantId, setVariantId] = useState(defaultVariant.id);
  const [matId, setMatId] = useState(MAT_OPTIONS[1].id);
  const [matWidthMm, setMatWidthMm] = useState(50);
  const [glassId, setGlassId] = useState(GLASS_OPTIONS[0].id);

  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [roomMode, setRoomMode] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  const product = products.find((p) => p.id === productId) || products[0];
  const variant =
    product.variants.find((v) => v.id === variantId) ||
    product.variants.find((v) => v.sizeLabel === "A3") ||
    product.variants[0];
  const mat = MAT_OPTIONS.find((m) => m.id === matId) || MAT_OPTIONS[0];
  const glass = GLASS_OPTIONS.find((g) => g.id === glassId) || GLASS_OPTIONS[0];

  const effectiveMatWidth = mat.id === "mat-none" ? 0 : matWidthMm;
  const dpiInfo = calculateEffectiveDpi(
    photoDims.w,
    photoDims.h,
    variant.innerWidthMm,
    variant.innerHeightMm,
    zoom
  );

  const unitPrice =
    variant.sellingPrice +
    (effectiveMatWidth > 0 ? mat.sellingPrice : 0) +
    glass.sellingPrice;

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setUploadStatus("File exceeds 50 MB limit. Please choose a smaller image.");
      return;
    }

    setUploadStatus("Preparing preview & checking resolution...");
    const objectUrl = URL.createObjectURL(file);

    // Measure natural pixel dimensions for accurate DPI calculation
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

    // Request Cloudflare R2 presigned URL in the background when R2 is configured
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
      // Local preview still works seamlessly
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
      productName: product.name,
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
    const design = buildDesignSnapshot();
    saveDesign(design);
    addToCart(design, 1);
    router.push("/cart");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#141619] text-white">
      <Navbar />

      <div className="mx-auto grid w-full max-w-[1440px] flex-1 grid-cols-1 lg:grid-cols-12">
        {/* Left Dark Studio Canvas (Mockup #3) */}
        <section className="flex flex-col justify-between bg-[#181A1D] p-4 sm:p-8 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-2 rounded-full bg-[#D97742] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#c56734]"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload Your Photo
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
                  Try: {sample.label}
                </button>
              ))}
            </div>

            {uploadStatus && (
              <span className="text-[11px] text-white/65">{uploadStatus}</span>
            )}
          </div>

          {/* Interactive Konva Canvas */}
          <div className="my-4 flex flex-1 items-center justify-center">
            <FrameCanvas
              ref={canvasRef}
              photoUrl={photoUrl}
              innerWidthMm={variant.innerWidthMm}
              innerHeightMm={variant.innerHeightMm}
              frameWidthMm={product.frameWidthMm}
              frameColorHex={product.colourHex}
              matWidthMm={effectiveMatWidth}
              matColorHex={mat.colourHex}
              isAntiGlare={glass.isAntiGlare}
              roomMode={roomMode}
              zoom={zoom}
              rotation={rotation}
              offsetX={offset.x}
              offsetY={offset.y}
              onDragOffsetChange={(x, y) => setOffset({ x, y })}
            />
          </div>

          {/* Bottom Studio Toolbar */}
          <div className="mx-auto flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#202327] px-3 py-2 text-xs">
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-white/85 hover:bg-white/10"
            >
              <RotateCw className="h-3.5 w-3.5" /> Rotate
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, +(z - 0.15).toFixed(2)))}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-white/85 hover:bg-white/10"
            >
              <ZoomOut className="h-3.5 w-3.5" /> Zoom Out
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, +(z + 0.15).toFixed(2)))}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-white/85 hover:bg-white/10"
            >
              <ZoomIn className="h-3.5 w-3.5" /> Zoom In
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setRotation(0);
                setOffset({ x: 0, y: 0 });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-white/85 hover:bg-white/10"
            >
              <Maximize2 className="h-3.5 w-3.5" /> Re-center
            </button>
            <button
              type="button"
              onClick={() => setRoomMode((v) => !v)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 transition",
                roomMode
                  ? "bg-[#C7A47A] font-semibold text-[#181A1D]"
                  : "text-white/85 hover:bg-white/10"
              )}
            >
              <Home className="h-3.5 w-3.5" /> {roomMode ? "Wall View: ON" : "Wall View"}
            </button>
          </div>
        </section>

        {/* Right Dark Configurator Sidebar (Mockup #3) */}
        <aside className="flex flex-col justify-between border-l border-white/10 bg-[#202327] p-6 lg:col-span-4">
          <div className="space-y-6">
            <div>
              <h1 className="text-lg font-semibold text-white">Design Your Frame</h1>
              <p className="text-xs text-white/55">
                Drag photo directly inside the frame to adjust crop position.
              </p>
            </div>

            {/* 1. Size */}
            <div>
              <label className="block text-xs font-semibold text-white/80">
                1. Choose Your Size
              </label>
              <select
                value={variant.id}
                onChange={(e) => setVariantId(e.target.value)}
                className="mt-2 w-full rounded-xl border border-white/15 bg-[#181A1D] px-3.5 py-2.5 text-xs text-white outline-none focus:border-[#D97742]"
              >
                {product.variants.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.sizeLabel} ({v.innerWidthMm} × {v.innerHeightMm} mm) —{" "}
                    {formatNgn(v.sellingPrice)}
                  </option>
                ))}
              </select>
            </div>

            {/* 2. Frame Style Swatches */}
            <div>
              <label className="block text-xs font-semibold text-white/80">
                2. Frame Style
              </label>
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {products.map((p) => {
                  const active = p.id === product.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setProductId(p.id);
                        const matching = p.variants.find(
                          (v) => v.sizeLabel === variant.sizeLabel
                        );
                        if (matching) setVariantId(matching.id);
                      }}
                      className={cn(
                        "rounded-xl border p-2 text-left transition",
                        active
                          ? "border-[#D97742] bg-white/10"
                          : "border-white/10 bg-[#181A1D] hover:border-white/25"
                      )}
                    >
                      <div
                        className="h-8 w-full rounded-md border border-white/15"
                        style={{ backgroundColor: p.colourHex }}
                      />
                      <p className="mt-1.5 truncate text-[11px] font-medium text-white/90">
                        {p.name.replace("The ", "")}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Mat Board */}
            <div>
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-white/80">
                  3. Mat Board
                </label>
                <span className="text-xs text-[#D97742]">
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
              <div className="mt-2.5 flex flex-wrap gap-2">
                {MAT_OPTIONS.map((m) => {
                  const active = m.id === mat.id;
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
                        "flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px]",
                        active
                          ? "border-[#D97742] bg-white/15 text-white"
                          : "border-white/10 bg-[#181A1D] text-white/75"
                      )}
                    >
                      {m.id !== "mat-none" && (
                        <span
                          className="h-3 w-3 rounded-sm border border-white/30"
                          style={{ backgroundColor: m.colourHex }}
                        />
                      )}
                      {m.colourName}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Glass Type */}
            <div>
              <label className="block text-xs font-semibold text-white/80">
                4. Glass Type
              </label>
              <div className="mt-2 space-y-2">
                {GLASS_OPTIONS.map((g) => (
                  <label
                    key={g.id}
                    className={cn(
                      "flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-xs",
                      glass.id === g.id
                        ? "border-[#D97742] bg-white/10 text-white"
                        : "border-white/10 bg-[#181A1D] text-white/75"
                    )}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="studio-glass"
                        checked={glass.id === g.id}
                        onChange={() => setGlassId(g.id)}
                        className="accent-[#D97742]"
                      />
                      {g.name}
                    </span>
                    <span className="text-[11px] text-white/60">
                      {g.sellingPrice > 0 ? `+${formatNgn(g.sellingPrice)}` : "Included"}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* DPI Quality Meter + Checkout Summary */}
          <div className="mt-6 border-t border-white/10 pt-5">
            <div
              className={cn(
                "flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs",
                dpiInfo.rating === "excellent" && "bg-emerald-500/15 text-emerald-300",
                dpiInfo.rating === "good" && "bg-teal-500/15 text-teal-300",
                dpiInfo.rating === "fair" && "bg-amber-500/15 text-amber-300",
                dpiInfo.rating === "low" && "bg-red-500/15 text-red-300"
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

            <div className="mt-4 flex items-end justify-between">
              <div>
                <p className="text-[11px] text-white/55">Estimated Delivery: 3–5 business days</p>
                <p className="text-xs text-white/75">Total Frame &amp; Print</p>
              </div>
              <p className="text-2xl font-bold text-white">{formatNgn(unitPrice)}</p>
            </div>

            <div className="mt-4 flex gap-2">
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
                onClick={handleAddToCart}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#D97742] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#c56734]"
              >
                <ShoppingCart className="h-4 w-4" />
                Add to Cart
              </button>
            </div>
          </div>
        </aside>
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
