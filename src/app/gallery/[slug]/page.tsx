"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Check, ImagePlus, ShoppingBag, Truck, ShieldCheck, Star } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { CUSTOMER_REVIEWS, GLASS_OPTIONS, MAT_OPTIONS } from "@/lib/mock-data";
import { cn, formatNgn } from "@/lib/utils";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { products, addToCart } = useStore();

  const product =
    products.find((p) => p.slug === params.slug) || products[0];

  const [selectedVariantId, setSelectedVariantId] = useState(
    product.variants.find((v) => v.sizeLabel === "A3")?.id || product.variants[0].id
  );
  const [selectedMatId, setSelectedMatId] = useState(MAT_OPTIONS[1].id);
  const [selectedGlassId, setSelectedGlassId] = useState(GLASS_OPTIONS[0].id);
  const [addedEmpty, setAddedEmpty] = useState(false);

  const variant =
    product.variants.find((v) => v.id === selectedVariantId) || product.variants[0];
  const mat = MAT_OPTIONS.find((m) => m.id === selectedMatId) || MAT_OPTIONS[0];
  const glass = GLASS_OPTIONS.find((g) => g.id === selectedGlassId) || GLASS_OPTIONS[0];

  const framedPrice = variant.sellingPrice + mat.sellingPrice + glass.sellingPrice;
  const emptyPrice = variant.emptyFramePrice + mat.sellingPrice + glass.sellingPrice;

  const outerW = Math.round(variant.innerWidthMm + mat.widthMm * 2 + product.frameWidthMm * 2);
  const outerH = Math.round(variant.innerHeightMm + mat.widthMm * 2 + product.frameWidthMm * 2);

  function handleAddEmptyFrame() {
    addToCart({
      id: `empty-${Date.now()}`,
      photoUrl: null,
      photoFilename: null,
      photoWidthPx: 0,
      photoHeightPx: 0,
      productId: product.id,
      productSlug: product.slug,
      productName: `${product.name} (Empty Frame)`,
      frameColorHex: product.colourHex,
      variantId: variant.id,
      sizeLabel: variant.sizeLabel,
      innerWidthMm: variant.innerWidthMm,
      innerHeightMm: variant.innerHeightMm,
      matId: mat.id,
      matName: mat.name,
      matColorHex: mat.colourHex,
      matWidthMm: mat.widthMm,
      glassId: glass.id,
      glassName: glass.name,
      isEmptyFrame: true,
      crop: { x: 0, y: 0, scale: 1, rotation: 0 },
      effectiveDpi: null,
      unitPrice: emptyPrice,
      createdAt: new Date().toISOString(),
    });
    setAddedEmpty(true);
    setTimeout(() => router.push("/cart"), 500);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        {/* Breadcrumb */}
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
          {/* Left Visual Column */}
          <div className="lg:col-span-6">
            <div className="flex aspect-[4/3] items-center justify-center rounded-3xl border border-[#DDD4C7] bg-[#EFEAE2] p-10">
              <div
                className="flex h-full w-4/5 items-center justify-center shadow-2xl transition-all"
                style={{
                  border: `16px solid ${product.colourHex}`,
                  backgroundColor: mat.widthMm > 0 ? mat.colourHex : "#F5F1E8",
                  padding: mat.widthMm > 0 ? "22px" : "0px",
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={product.images[0]}
                  alt={product.name}
                  className="h-full w-full object-cover shadow-inner"
                />
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              {[
                { label: "Mitred Corner Detail", hex: product.colourHex },
                { label: "Archival Mat Bevel", hex: "#EFEAE2" },
                { label: "Living Room Scale", hex: "#E2D9CC" },
              ].map((thumb) => (
                <div
                  key={thumb.label}
                  className="flex h-24 flex-col items-center justify-center rounded-xl border border-[#DDD4C7] bg-white p-2 text-center"
                >
                  <span
                    className="h-8 w-8 rounded-md border border-black/10"
                    style={{ backgroundColor: thumb.hex }}
                  />
                  <span className="mt-1.5 text-[11px] font-medium text-[#5C5852]">
                    {thumb.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right Config Column (Mockup #5) */}
          <div className="lg:col-span-6">
            <h1 className="font-serif text-3xl font-semibold text-[#232629] sm:text-4xl">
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
                In Stock / Handcrafted to Order
              </span>
            </div>

            {/* Size Selector */}
            <div className="mt-6">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                Dimensions (Choose Size)
              </h2>
              <div className="mt-2.5 grid grid-cols-4 gap-2">
                {product.variants.map((v) => {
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
                Art size: {variant.innerWidthMm} × {variant.innerHeightMm} mm | Outer size:{" "}
                {outerW} × {outerH} mm {mat.widthMm > 0 ? "with mat" : "without mat"}
              </p>
            </div>

            {/* Mat & Glass */}
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#6E6962]">
                  Mat Option
                </h2>
                <div className="mt-2 space-y-2">
                  {MAT_OPTIONS.slice(0, 3).map((m) => (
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
                  {GLASS_OPTIONS.map((g) => (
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

            {/* Dual CTA: Customize With Your Photo + Add Empty Frame */}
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
            {CUSTOMER_REVIEWS.map((rev) => (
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
