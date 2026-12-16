"use client";

import Link from "next/link";
import { Upload, Sliders, Truck, ShieldCheck, Star, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { formatNgn } from "@/lib/utils";

export default function HomePage() {
  const { products, reviews } = useStore();
  const activeProducts = products.filter((p) => p.status === "active");
  const featured = activeProducts.filter((p) => p.isFeatured).slice(0, 8);
  const heroFrame =
    activeProducts.find((p) => p.slug === "fyp-04-heritage-bronze-espresso") ||
    activeProducts[0];
  const ap = heroFrame?.aperture || { x: 0.3167, y: 0.2956, w: 0.3666, h: 0.4111, imgAspect: 0.8 };

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEAE2] px-3.5 py-1 text-xs font-medium text-[#8C735B]">
                Custom Photo Framing • Nigeria
              </span>
              <h1 className="mt-4 font-serif text-3xl font-semibold leading-[1.08] tracking-tight text-[#8C735B] sm:mt-5 sm:text-5xl lg:text-6xl">
                Frame Your Photos,{" "}
                <span className="text-[#232629]">Previewed Before You Order.</span>
              </h1>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#5C5852] sm:mt-5 sm:text-base">
                Upload your photograph, preview it live inside our wood, metal,
                and classic frames, and order it printed and framed or as an
                empty frame.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:mt-8 sm:flex-row sm:items-center">
                <Link
                  href="/studio"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#232629] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3A3E42] sm:px-8 sm:py-4"
                >
                  <Upload className="h-4 w-4" />
                  Upload Your Photo
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CFC5B6] bg-white px-7 py-3.5 text-sm font-semibold text-[#232629] transition hover:bg-[#EFEAE2] sm:py-4"
                >
                  Explore Frames
                </Link>
              </div>

              <p className="mt-3 text-xs text-[#736D65]">
                Supports JPG, PNG, HEIC, WebP • Max 50MB • Instant print-quality DPI check
              </p>
            </div>

            {/* Hero Real Frame Composite Showcase */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[#DDD4C7] bg-[#EAE6DD] p-6 sm:p-10">
                <div className="relative mx-auto max-w-[340px]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={heroFrame.images[0]}
                    alt={heroFrame.name}
                    className="block h-auto w-full rounded-lg shadow-sm"
                  />
                  {/* Customer Portrait Composited Inside Exact Frame Aperture */}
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
                      src="https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=700&q=80"
                      alt="Framed family portrait"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-white/95 px-4 py-3 text-xs backdrop-blur">
                  <div>
                    <p className="font-semibold text-[#232629]">
                      {heroFrame.name} ({heroFrame.code}) • A3
                    </p>
                    <p className="text-[#6E6962]">
                      Off-White Mat • Anti-Glare Acrylic
                    </p>
                  </div>
                  <Link
                    href={`/studio?frame=${heroFrame.slug}`}
                    className="inline-flex items-center gap-1 rounded-full bg-[#232629] px-3.5 py-1.5 font-semibold text-white hover:bg-[#3A3E42]"
                  >
                    Try This Frame <ArrowRight className="h-3 w-3" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3-Step How It Works Band */}
        <section className="border-y border-[#DDD4C7] bg-[#EFEAE2]">
          <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="text-center font-serif text-2xl font-semibold text-[#232629] sm:text-3xl">
              How It Works
            </h2>
            <div className="mt-8 grid grid-cols-1 gap-8 md:grid-cols-3">
              {[
                {
                  icon: Upload,
                  title: "1. Upload Your Photo",
                  desc: "Drag & drop from your phone or laptop. Our DPI meter checks print sharpness automatically.",
                },
                {
                  icon: Sliders,
                  title: "2. Preview Inside Real Frames",
                  desc: "See your photo fitted inside our real frames, adjust the crop, and choose your size, mat, and glass.",
                },
                {
                  icon: Truck,
                  title: "3. Printed, Framed & Delivered",
                  desc: "Your original HD photo is printed, fitted into your chosen frame, inspected, and delivered ready to hang.",
                },
              ].map((step) => (
                <div key={step.title} className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#CFC5B6] bg-[#F9F7F3] text-[#232629]">
                    <step.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-[#232629]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-[#5C5852]">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Curated Frames (Real Optimized WebPs) */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-serif text-3xl font-semibold text-[#232629]">
                Featured Frames
              </h2>
              <p className="mt-1 text-sm text-[#5C5852]">
                Select any frame to upload your photo and preview it live — or order it as an empty frame.
              </p>
            </div>
            <Link
              href="/gallery"
              className="inline-flex items-center gap-1 text-sm font-semibold text-[#232629] hover:text-[#8C735B]"
            >
              View All Frames <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3.5 sm:mt-8 sm:gap-6 lg:grid-cols-4">
            {featured.map((product) => {
              const lowestPrice = Math.min(
                ...product.variants.map((v) => v.sellingPrice)
              );
              return (
                <div
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white transition hover:shadow-md"
                >
                  <Link
                    href={`/gallery/${product.slug}`}
                    className="relative flex aspect-[4/5] items-center justify-center overflow-hidden bg-[#EAE7DF] p-3"
                  >
                    <span className="absolute left-3 top-3 z-10 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#5C5852] backdrop-blur">
                      {product.code}
                    </span>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                    <div>
                      <h3 className="text-xs font-semibold text-[#232629] sm:text-sm">
                        {product.name}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#6E6962] sm:text-xs">
                        {product.material} • {product.style}
                      </p>
                    </div>
                    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 border-t border-[#F2EDE4] pt-2.5 sm:mt-3 sm:pt-3">
                      <span className="text-xs font-semibold text-[#232629] sm:text-sm">
                        From {formatNgn(lowestPrice)}
                      </span>
                      <Link
                        href={`/gallery/${product.slug}`}
                        className="text-[11px] font-semibold text-[#8C735B] underline underline-offset-4 hover:text-[#232629] sm:text-xs"
                      >
                        Preview
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Verified Customer Reviews — shown only once real orders have reviews */}
        {reviews.length > 0 && (
          <section className="border-t border-[#DDD4C7] bg-white py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                {reviews.slice(0, 3).map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#EFEAE2] bg-[#F9F7F3] p-6"
                  >
                    <div className="flex items-center gap-1 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#4A4D50]">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                    <div className="mt-4 flex items-center justify-between text-xs text-[#6E6962]">
                      <span className="font-semibold text-[#232629]">
                        {rev.reviewerName}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <ShieldCheck className="h-3.5 w-3.5" /> Verified Buyer
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
