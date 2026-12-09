"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Check,
  Eye,
  ImagePlus,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Star,
  ZoomIn,
} from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { cn, formatNgn } from "@/lib/utils";

const SAMPLE_PORTRAIT =
  "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=800&q=80";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { products, matOptions, glassOptions, reviews, addToCart } = useStore();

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
  const [viewMode, setViewMode] = useState<"empty" | "sample" | "corner">("empty");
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
  const ap = product.aperture;

  const productReviews = reviews.filter((r) => r.productId === product.id);
  const displayedReviews = productReviews.length > 0 ? productReviews : reviews.slice(0, 3);

  function handleAddEmptyFrame() {
    addToCart({
      id: `empty-${Date.now()}`,
      photoUrl: null,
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
    setTimeout(() => router.push("/cart"), 450);
  }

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
            Gallery
          </Link>{" "}
          &gt; <span className="font-medium text-[#232629]">{product.name}</span>
        </nav>

        <div className="mt-6 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left Real Frame Showcase */}
          <div className="lg:col-span-6">
            <div className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-3xl border border-[#DDD4C7] bg-[#EAE7DF] p-6 sm:p-10">
              <span className="absolute left-4 top-4 z-10 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold text-[#232629] backdrop-blur">
                {product.code}
              </span>

              {viewMode === "corner" ? (
                <div className="h-[380px] w-full overflow-hidden rounded-2xl">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.images[0]}
                    alt={`${product.name} corner detail`}
                    className="h-full w-full origin-top-left scale-[2.1] object-cover"
                  />
                </div>
              ) : (
                <div className="relative inline-block max-w-[360px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={product.images[0]}
                    alt={product.name}
                    className="block max-h-[440px] w-auto object-contain"
                  />
                  {viewMode === "sample" && ap && (
                    <div
                      className="absolute overflow-hidden shadow-inner"
                      style={{
                        left: `${ap.x * 100}%`,
                        top: `${ap.y * 100}%`,
                        width: `${ap.w * 100}%`,
                        height: `${ap.h * 100}%`,
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={SAMPLE_PORTRAIT}
                        alt="Sample framed portrait"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Interactive View Switcher */}
            <div className="mt-3 grid grid-cols-3 gap-2.5">
              <button
                type="button"
                onClick={() => setViewMode("empty")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition",
                  viewMode === "empty"
                    ? "border-[#232629] bg-[#232629] text-white"
                    : "border-[#DDD4C7] bg-white text-[#232629] hover:bg-[#EFEAE2]"
                )}
              >
                <Eye className="h-3.5 w-3.5" /> Empty Frame
              </button>
              <button
                type="button"
                onClick={() => setViewMode("sample")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-xl border py-2.5 text-xs font-semibold transition",
                  viewMode === "sample"
                    ? "border-[#232629] bg-[#232629] text-white"
                    : "border-[#DDD4C7] bg-white text-[#232629] hover:bg-[#EFEAE2]"
                )}
              >
                <ImagePlus className="h-3.5 w-3.5" /> Sample Art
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
                <ZoomIn className="h-3.5 w-3.5" /> Corner Zoom
              </button>
            </div>
          </div>

          {/* Right Config Column */}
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

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <span className="text-2xl font-bold text-[#232629]">
                {formatNgn(framedPrice)}
              </span>
              <span className="rounded-full bg-[#EFEAE2] px-3 py-1 text-xs font-medium text-[#5C5852]">
                Framed Print Price • Empty Frame: {formatNgn(emptyPrice)}
              </span>
            </div>

            {/* Size Selector */}
            <div className="mt-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                Dimensions (Choose Size)
              </h2>
              <div className="mt-2.5 grid grid-cols-4 gap-2">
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
                          "rounded-xl border px-2 py-2.5 text-center transition",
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
              <p className="mt-2 text-xs text-[#6E6962]">
                Art size: {variant.innerWidthMm} × {variant.innerHeightMm} mm | Est. outer:{" "}
                {outerW} × {outerH} mm ({product.frameWidthMm}mm moulding)
              </p>
            </div>

            {/* Mat & Glass */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                  Mat Option
                </h2>
                <div className="mt-2 space-y-2">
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
                  Glass Option
                </h2>
                <div className="mt-2 space-y-2">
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
                      <span className="text-[#6E6962]">
                        {g.sellingPrice > 0 ? `+${formatNgn(g.sellingPrice)}` : "Included"}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Dual CTA */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                href={`/studio?frame=${product.slug}&size=${variant.sizeLabel}`}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#232629] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#3A3E42]"
              >
                <ImagePlus className="h-4 w-4" />
                Customize With Your Photo
              </Link>

              {product.allowEmptyFrame && (
                <button
                  type="button"
                  onClick={handleAddEmptyFrame}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#232629] bg-white px-5 py-3.5 text-sm font-semibold text-[#232629] transition hover:bg-[#EFEAE2]"
                >
                  {addedEmpty ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-700" /> Added!
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      Add Empty Frame ({formatNgn(emptyPrice)})
                    </>
                  )}
                </button>
              )}
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-[#DDD4C7] bg-[#EFEAE2] px-4 py-3 text-xs text-[#4A4D50]">
              <Truck className="h-4 w-4 shrink-0 text-[#8C735B]" />
              <div>
                <p className="font-semibold text-[#232629]">
                  Ready to dispatch in {product.leadTimeDays}–{product.leadTimeDays + 2} business days
                </p>
                <p>Lagos Metro, Owerri &amp; Insured Nationwide Delivery • 48-Hour Remake Guarantee</p>
              </div>
            </div>
          </div>
        </div>

        {/* Product Reviews */}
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
      </main>

      <Footer />
    </div>
  );
}
