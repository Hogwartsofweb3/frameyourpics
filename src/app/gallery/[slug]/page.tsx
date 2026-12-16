"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useRef, useState } from "react";
import {
  Check,
  Eye,
  ImagePlus,
  Maximize2,
  RotateCw,
  ShoppingBag,
  ShoppingCart,
  Truck,
  ShieldCheck,
  Star,
  Upload,
  X,
  ZoomIn,
  AlertTriangle,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { formatFileSize, uploadCustomerHdPhoto } from "@/lib/hd-upload";
import { calculateEffectiveDpi, cn, formatNgn } from "@/lib/utils";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const {
    products,
    matOptions,
    glassOptions,
    reviews,
    settings,
    activePhoto,
    setActivePhoto,
    addSavedPhoto,
    saveDesign,
    addToCart,
  } = useStore();

  const product = products.find((p) => p.slug === params.slug) || products[0];
  const availMats = matOptions.filter((m) => m.isAvailable);
  const availGlass = glassOptions.filter((g) => g.isAvailable);

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants.find((v) => v.sizeLabel === "A3")?.id || product.variants[0].id
  );
  const [selectedMatId, setSelectedMatId] = useState(
    availMats[1]?.id || availMats[0]?.id || "mat-none"
  );
  const [selectedGlassId, setSelectedGlassId] = useState(
    availGlass[0]?.id || "glass-standard"
  );

  // Live on-page photo preview controls
  const [viewMode, setViewMode] = useState<"frame" | "corner">("frame");
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState("");
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(
    null
  );

  const [addedFramed, setAddedFramed] = useState(false);
  const [addedEmpty, setAddedEmpty] = useState(false);

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const mat = availMats.find((m) => m.id === selectedMatId) || availMats[0];
  const glass = availGlass.find((g) => g.id === selectedGlassId) || availGlass[0];

  const framedPrice =
    variant.sellingPrice + (mat?.sellingPrice || 0) + (glass?.sellingPrice || 0);
  const emptyPrice =
    variant.emptyFramePrice + (mat?.sellingPrice || 0) + (glass?.sellingPrice || 0);

  const matW = mat?.widthMm || 0;
  const outerW = Math.round(variant.innerWidthMm + matW * 2 + product.frameWidthMm * 2);
  const outerH = Math.round(variant.innerHeightMm + matW * 2 + product.frameWidthMm * 2);
  const ap = product.aperture || { x: 0.32, y: 0.3, w: 0.36, h: 0.4, imgAspect: 0.75 };

  // Expand aperture slightly if customer toggles "No Mat"
  const expand = mat?.id === "mat-none" ? 0.052 : 0;
  const ax = Math.max(0.12, ap.x - expand);
  const ay = Math.max(0.12, ap.y - expand);
  const aw = Math.min(0.76, ap.w + expand * 2);
  const ah = Math.min(0.76, ap.h + expand * 2);

  const dpiInfo = activePhoto
    ? calculateEffectiveDpi(
        activePhoto.widthPx,
        activePhoto.heightPx,
        variant.innerWidthMm,
        variant.innerHeightMm,
        zoom
      )
    : null;

  const blockedByLowDpi = Boolean(
    activePhoto && settings.lowDpiBlockCheckout && dpiInfo?.rating === "low"
  );

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const displayedReviews = productReviews.length > 0 ? productReviews : reviews.slice(0, 3);

  async function handlePhotoUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr("");
    setUploading(true);
    try {
      const asset = await uploadCustomerHdPhoto(file);
      addSavedPhoto(asset);
      setViewMode("frame");
      setZoom(1);
      setRotation(0);
      setPan({ x: 0, y: 0 });
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : "Upload failed. Try another image.");
    } finally {
      setUploading(false);
    }
  }

  function handleAddFramedPhotoToCart() {
    if (!activePhoto) {
      fileInputRef.current?.click();
      return;
    }
    if (blockedByLowDpi) return;

    const design = {
      id: `des-${Date.now()}`,
      photoUrl: activePhoto.previewUrl,
      photoStorageKey: activePhoto.storageKey,
      photoFilename: activePhoto.originalFilename,
      photoWidthPx: activePhoto.widthPx,
      photoHeightPx: activePhoto.heightPx,
      photoFileSizeBytes: activePhoto.fileSizeBytes,
      productId: product.id,
      productSlug: product.slug,
      productName: `${product.name} (${product.code})`,
      frameImageUrl: product.images[0],
      frameColorHex: product.colourHex,
      variantId: variant.id,
      sizeLabel: variant.sizeLabel,
      innerWidthMm: variant.innerWidthMm,
      innerHeightMm: variant.innerHeightMm,
      matId: mat?.id === "mat-none" ? null : mat?.id || null,
      matName: mat?.name || "No Mat",
      matColorHex: mat?.colourHex || "#FFFFFF",
      matWidthMm: matW,
      glassId: glass?.id || "glass-standard",
      glassName: glass?.name || "Standard Clear Glass",
      isEmptyFrame: false,
      crop: { x: pan.x, y: pan.y, scale: zoom, rotation },
      effectiveDpi: dpiInfo?.dpi || null,
      unitPrice: framedPrice,
      createdAt: new Date().toISOString(),
    };

    saveDesign(design);
    addToCart(design, 1);
    setAddedFramed(true);
    setTimeout(() => router.push("/cart"), 400);
  }

  function handleAddEmptyFrame() {
    addToCart({
      id: `empty-${Date.now()}`,
      photoUrl: null,
      photoStorageKey: null,
      photoFilename: null,
      photoWidthPx: 0,
      photoHeightPx: 0,
      productId: product.id,
      productSlug: product.slug,
      productName: `${product.name} (${product.code} • Empty Frame)`,
      frameImageUrl: product.images[0],
      frameColorHex: product.colourHex,
      variantId: variant.id,
      sizeLabel: variant.sizeLabel,
      innerWidthMm: variant.innerWidthMm,
      innerHeightMm: variant.innerHeightMm,
      matId: mat?.id || null,
      matName: mat?.name || "No Mat",
      matColorHex: mat?.colourHex || "#FFFFFF",
      matWidthMm: matW,
      glassId: glass?.id || "glass-standard",
      glassName: glass?.name || "Standard Clear Glass",
      isEmptyFrame: true,
      crop: { x: 0, y: 0, scale: 1, rotation: 0 },
      effectiveDpi: null,
      unitPrice: emptyPrice,
      createdAt: new Date().toISOString(),
    });
    setAddedEmpty(true);
    setTimeout(() => router.push("/cart"), 400);
  }

  const showColouredMatTint =
    activePhoto &&
    mat &&
    mat.id !== "mat-none" &&
    mat.id !== "mat-cream" &&
    mat.id !== "mat-white";

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <nav className="text-xs text-[#6E6962]">
          <Link href="/" className="hover:text-[#232629]">
            Home
          </Link>{" "}
          &gt;{" "}
          <Link href="/gallery" className="hover:text-[#232629]">
            Shop Frames
          </Link>{" "}
          &gt; <span className="font-medium text-[#232629]">{product.name}</span>
        </nav>

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* LEFT: Interactive Frame & Live Customer Photo Preview */}
          <div className="lg:col-span-6">
            <div className="relative flex min-h-[430px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-[#DDD4C7] bg-[#EAE7DF] p-5 sm:p-8">
              <span className="absolute left-4 top-4 z-10 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#232629] backdrop-blur">
                {product.code}
              </span>

              {activePhoto && viewMode === "frame" && (
                <button
                  type="button"
                  onClick={() => setActivePhoto(null)}
                  className="absolute right-4 top-4 z-10 inline-flex items-center gap-1 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[#5C5852] shadow-xs backdrop-blur hover:text-red-700"
                >
                  <X className="h-3 w-3" /> View Empty Frame
                </button>
              )}

              {viewMode === "corner" ? (
                <div className="h-[390px] w-full overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.images[0]}
                    alt={`${product.name} corner detail`}
                    className="h-full w-full origin-top-left scale-[2.1] object-cover"
                  />
                </div>
              ) : (
                <div className="relative inline-block max-w-[360px] select-none">
                  {/* Real Photographed Frame Moulding */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    draggable={false}
                    className="block max-h-[450px] w-auto object-contain"
                  />

                  {/* Optional Custom Coloured Mat Ring (Black / Navy / Grey) */}
                  {showColouredMatTint && (
                    <div
                      className="pointer-events-none absolute transition-colors"
                      style={{
                        left: `${Math.max(0.14, ax - 0.045) * 100}%`,
                        top: `${Math.max(0.14, ay - 0.045) * 100}%`,
                        width: `${Math.min(0.72, aw + 0.09) * 100}%`,
                        height: `${Math.min(0.72, ah + 0.09) * 100}%`,
                        backgroundColor: mat.colourHex,
                      }}
                    />
                  )}

                  {/* Customer Uploaded Photo Live Inside Exact Frame Aperture */}
                  {activePhoto && (
                    <div
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        setDragging(true);
                        dragStartRef.current = {
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: pan.x,
                          origY: pan.y,
                        };
                      }}
                      onPointerMove={(e) => {
                        if (!dragging || !dragStartRef.current) return;
                        const dx = e.clientX - dragStartRef.current.startX;
                        const dy = e.clientY - dragStartRef.current.startY;
                        setPan({
                          x: Math.max(-120, Math.min(120, dragStartRef.current.origX + dx)),
                          y: Math.max(-120, Math.min(120, dragStartRef.current.origY + dy)),
                        });
                      }}
                      onPointerUp={() => setDragging(false)}
                      className="absolute cursor-grab touch-none overflow-hidden shadow-inner active:cursor-grabbing"
                      style={{
                        left: `${ax * 100}%`,
                        top: `${ay * 100}%`,
                        width: `${aw * 100}%`,
                        height: `${ah * 100}%`,
                      }}
                      title="Drag to reposition your photo inside the frame"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={activePhoto.previewUrl}
                        alt={activePhoto.originalFilename}
                        draggable={false}
                        className="h-full w-full object-cover transition-transform duration-75"
                        style={{
                          transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom}) rotate(${rotation}deg)`,
                        }}
                      />

                      {/* Subtle Clear Glass Glare Sheen */}
                      {!glass?.isAntiGlare && (
                        <div
                          className="pointer-events-none absolute inset-0"
                          style={{
                            background:
                              "linear-gradient(125deg, transparent 35%, rgba(255,255,255,0.14) 50%, transparent 65%)",
                          }}
                        />
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Quick Interactive Adjustment Controls When Photo Is Loaded */}
              {activePhoto && viewMode === "frame" && (
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2 rounded-2xl bg-white/95 px-3.5 py-2 text-xs shadow-xs backdrop-blur">
                  <span className="text-[11px] font-medium text-[#6E6962]">
                    Drag photo to adjust:
                  </span>
                  <input
                    type="range"
                    min={1}
                    max={2.4}
                    step={0.05}
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                    className="w-24 accent-[#232629]"
                    aria-label="Zoom photo"
                  />
                  <button
                    type="button"
                    onClick={() => setRotation((r) => (r + 90) % 360)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DDD4C7] px-2.5 py-1 font-semibold text-[#232629] hover:bg-[#EFEAE2]"
                  >
                    <RotateCw className="h-3 w-3" /> Rotate
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setZoom(1);
                      setRotation(0);
                      setPan({ x: 0, y: 0 });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#DDD4C7] px-2.5 py-1 font-semibold text-[#232629] hover:bg-[#EFEAE2]"
                  >
                    <Maximize2 className="h-3 w-3" /> Fit
                  </button>
                </div>
              )}
            </div>

            {/* View Mode Pills */}
            <div className="mt-3 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setViewMode("frame")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition",
                  viewMode === "frame"
                    ? "border-[#232629] bg-[#232629] text-white"
                    : "border-[#DDD4C7] bg-white text-[#232629] hover:bg-[#EFEAE2]"
                )}
              >
                <Eye className="h-3.5 w-3.5" />
                {activePhoto ? "Live Framed Preview" : "Full Frame View"}
              </button>
              <button
                type="button"
                onClick={() => setViewMode("corner")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition",
                  viewMode === "corner"
                    ? "border-[#232629] bg-[#232629] text-white"
                    : "border-[#DDD4C7] bg-white text-[#232629] hover:bg-[#EFEAE2]"
                )}
              >
                <ZoomIn className="h-3.5 w-3.5" /> Moulding Corner Detail
              </button>
            </div>
          </div>

          {/* RIGHT: Jumia-Style Upload Box, Specs & Instant Add to Cart */}
          <div className="lg:col-span-6">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#8C735B]">
              <span>{product.material}</span> • <span>{product.style}</span> •{" "}
              <span>{product.colour}</span>
            </div>
            <h1 className="mt-1 font-serif text-3xl font-semibold text-[#232629] sm:text-4xl">
              {product.name}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#5C5852]">
              {product.description}
            </p>

            <div className="mt-4 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-bold text-[#232629]">
                {formatNgn(framedPrice)}
              </span>
              <span className="text-xs text-[#6E6962]">
                Includes HD Print + Handcrafted Frame (Empty frame: {formatNgn(emptyPrice)})
              </span>
            </div>

            {/* PROMINENT ON-PAGE PHOTO UPLOAD & PREVIEW BOX */}
            <div className="mt-5 rounded-2xl border-2 border-dashed border-[#C7A47A] bg-white p-4 shadow-xs">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
                onChange={handlePhotoUpload}
                className="hidden"
              />

              {!activePhoto ? (
                <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
                  <div>
                    <p className="text-sm font-semibold text-[#232629]">
                      Test Your Picture in This Frame
                    </p>
                    <p className="mt-0.5 text-xs text-[#5C5852]">
                      Upload your photo (HD quality retained up to 50MB) to preview it live before ordering.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex shrink-0 items-center gap-2 rounded-full bg-[#D97742] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#c56734] disabled:opacity-60"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {uploading ? "Uploading HD..." : "Upload & Preview"}
                  </button>
                </div>
              ) : (
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#232629]">
                        Previewing: {activePhoto.originalFilename}
                      </p>
                      <p className="text-[11px] text-emerald-700 font-medium">
                        Original HD Retained ({activePhoto.widthPx} × {activePhoto.heightPx} px •{" "}
                        {formatFileSize(activePhoto.fileSizeBytes)})
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-1.5 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      {uploading ? "Uploading..." : "Change Photo"}
                    </button>
                  </div>

                  {dpiInfo && (
                    <div
                      className={cn(
                        "flex items-center gap-2 rounded-xl px-3 py-2 text-xs",
                        dpiInfo.rating === "excellent" && "bg-emerald-50 text-emerald-800",
                        dpiInfo.rating === "good" && "bg-teal-50 text-teal-800",
                        dpiInfo.rating === "fair" && "bg-amber-50 text-amber-800",
                        dpiInfo.rating === "low" && "bg-red-50 text-red-800"
                      )}
                    >
                      {dpiInfo.rating === "low" ? (
                        <AlertTriangle className="h-4 w-4 shrink-0" />
                      ) : (
                        <ShieldCheck className="h-4 w-4 shrink-0" />
                      )}
                      <span>
                        <strong>Print Quality ({variant.sizeLabel}):</strong> {dpiInfo.label} —{" "}
                        {dpiInfo.message}
                      </span>
                    </div>
                  )}
                </div>
              )}

              {uploadErr && (
                <p className="mt-2 text-xs font-medium text-red-600">{uploadErr}</p>
              )}
            </div>

            {/* Size Selector */}
            <div className="mt-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                1. Choose Frame Size
              </h2>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {product.variants
                  .filter((v) => v.isAvailable)
                  .map((v) => {
                    const active = v.id === variant.id;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setSelectedVariantId(v.id)}
                        className={cn(
                          "rounded-xl border px-2 py-2 text-center transition",
                          active
                            ? "border-[#232629] bg-[#232629] text-white"
                            : "border-[#DDD4C7] bg-white text-[#232629] hover:bg-[#EFEAE2]"
                        )}
                      >
                        <div className="text-xs font-semibold">{v.sizeLabel}</div>
                        <div
                          className={cn(
                            "mt-0.5 text-[10px]",
                            active ? "text-white/80" : "text-[#6E6962]"
                          )}
                        >
                          {formatNgn(v.sellingPrice)}
                        </div>
                      </button>
                    );
                  })}
              </div>
              <p className="mt-1.5 text-xs text-[#6E6962]">
                Photo print area: {variant.innerWidthMm} × {variant.innerHeightMm} mm | Outer
                frame: ~{outerW} × {outerH} mm
              </p>
            </div>

            {/* Mat & Glass */}
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                  2. Inner Mat Border
                </h2>
                <div className="mt-2 space-y-1.5">
                  {availMats.slice(0, 4).map((m) => (
                    <label
                      key={m.id}
                      className="flex cursor-pointer items-center justify-between rounded-xl border border-[#DDD4C7] bg-white px-3 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2 font-medium text-[#232629]">
                        <input
                          type="radio"
                          name="mat"
                          checked={selectedMatId === m.id}
                          onChange={() => setSelectedMatId(m.id)}
                          className="accent-[#232629]"
                        />
                        {m.name}
                      </span>
                      <span className="text-[#6E6962]">
                        {m.sellingPrice > 0 ? `+${formatNgn(m.sellingPrice)}` : "Included"}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                  3. Glazing / Glass
                </h2>
                <div className="mt-2 space-y-1.5">
                  {availGlass.map((g) => (
                    <label
                      key={g.id}
                      className="flex cursor-pointer items-center justify-between rounded-xl border border-[#DDD4C7] bg-white px-3 py-2 text-xs"
                    >
                      <span className="flex items-center gap-2 font-medium text-[#232629]">
                        <input
                          type="radio"
                          name="glass"
                          checked={selectedGlassId === g.id}
                          onChange={() => setSelectedGlassId(g.id)}
                          className="accent-[#232629]"
                        />
                        {g.name}
                      </span>
                      <span className="shrink-0 whitespace-nowrap text-[#6E6962]">
                        {g.sellingPrice > 0 ? `+${formatNgn(g.sellingPrice)}` : "Included"}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Instant Order CTAs */}
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={blockedByLowDpi}
                onClick={handleAddFramedPhotoToCart}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#232629] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3A3E42] disabled:opacity-50"
              >
                {addedFramed ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" /> Added to Cart!
                  </>
                ) : activePhoto ? (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    Add Framed Photo to Cart ({formatNgn(framedPrice)})
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    Upload Photo to Frame &amp; Order
                  </>
                )}
              </button>

              {product.allowEmptyFrame && (
                <button
                  type="button"
                  onClick={handleAddEmptyFrame}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#232629] bg-white px-5 py-3.5 text-xs font-semibold text-[#232629] transition hover:bg-[#EFEAE2]"
                >
                  {addedEmpty ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" /> Added!
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Empty Frame ({formatNgn(emptyPrice)})
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between text-xs text-[#6E6962]">
              <span>Want to compare side-by-side in darkroom view?</span>
              <Link
                href={`/studio?frame=${product.slug}&size=${variant.sizeLabel}`}
                className="font-semibold text-[#8C735B] underline"
              >
                Open Fullscreen Studio →
              </Link>
            </div>

            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#DDD4C7] bg-[#EFEAE2] px-4 py-3 text-xs text-[#4A4D50]">
              <Truck className="h-4 w-4 shrink-0 text-[#8C735B]" />
              <div>
                <p className="font-semibold text-[#232629]">
                  Handcrafted &amp; dispatched in {product.leadTimeDays}–{product.leadTimeDays + 2}{" "}
                  business days
                </p>
                <p>
                  Your original HD photo is printed at full resolution, fitted into your frame, inspected, and delivered ready to hang.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Verified Reviews — shown only once real orders have reviews */}
        {displayedReviews.length > 0 && (
          <section className="mt-16 border-t border-[#DDD4C7] pt-10">
            <h2 className="font-serif text-2xl font-semibold text-[#232629]">
              Verified Customer Reviews
            </h2>
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-3">
              {displayedReviews.map((rev) => (
                <div key={rev.id} className="rounded-2xl border border-[#DDD4C7] bg-white p-5">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-2.5 text-xs leading-relaxed text-[#4A4D50]">
                    {rev.comment}
                  </p>
                  <div className="mt-3 flex items-center justify-between text-[11px] text-[#6E6962]">
                    <span className="font-semibold text-[#232629]">{rev.reviewerName}</span>
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <ShieldCheck className="h-3 w-3" /> Verified Buyer
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
