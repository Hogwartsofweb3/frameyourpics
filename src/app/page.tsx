"use client";

import Link from "next/link";
import { Upload, Sliders, Truck, ShieldCheck, Star, ArrowRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { CUSTOMER_REVIEWS } from "@/lib/mock-data";
import { formatNgn } from "@/lib/utils";

export default function HomePage() {
  const { products } = useStore();
  const featured = products.filter((p) => p.isFeatured && p.status === "active").slice(0, 4);

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section (Mockup #1) */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEAE2] px-3.5 py-1 text-xs font-medium text-[#8C735B]">
                Handcrafted in Nigeria • Delivered Nationwide
              </span>
              <h1 className="mt-5 font-serif text-4xl font-semibold leading-[1.1] tracking-tight text-[#8C735B] sm:text-5xl lg:text-6xl">
                Transform Your Memories into{" "}
                <span className="text-[#232629]">Masterpieces.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C5852]">
                Custom framing made simple. Upload your photograph, preview it live
                inside our curated solid wood and architectural metal frames, and
                we&apos;ll handcraft and deliver it ready to hang.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/studio"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#232629] px-8 py-4 text-sm font-semibold text-white shadow-sm transition hover:bg-[#3A3E42]"
                >
                  <Upload className="h-4 w-4" />
                  Upload Your Photo
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#CFC5B6] bg-white px-7 py-4 text-sm font-semibold text-[#232629] transition hover:bg-[#EFEAE2]"
                >
                  Browse Curated Frames
                </Link>
              </div>

              <p className="mt-3 text-xs text-[#736D65]">
                Supports JPG, PNG, HEIC, WebP • Max 50MB • Instant print-quality DPI check
              </p>
            </div>

            {/* Hero Framed Showcase */}
            <div className="lg:col-span-6">
              <div className="relative overflow-hidden rounded-3xl border border-[#DDD4C7] bg-[#EFEAE2] p-8 sm:p-12">
                <div className="mx-auto max-w-sm rounded-sm border-[14px] border-[#5B3E2B] bg-[#F5F1E8] p-6 shadow-2xl">
                  <div className="aspect-[4/5] overflow-hidden bg-[#D5CDC2] shadow-inner">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=800&q=80"
                      alt="Framed family memory in walnut frame"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-between rounded-2xl bg-white/90 px-4 py-3 text-xs backdrop-blur">
                  <div>
                    <p className="font-semibold text-[#232629]">The Gallery Walnut • A3</p>
                    <p className="text-[#6E6962]">50mm Archival Cream Mat • Anti-Glare Acrylic</p>
                  </div>
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700">
                    300+ DPI Ready
                  </span>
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
                  desc: "Drag & drop from your phone or computer. We check print sharpness automatically.",
                },
                {
                  icon: Sliders,
                  title: "2. Customize Your Frame",
                  desc: "Preview your photo live in curated wood & metal mouldings, mats, and glazing.",
                },
                {
                  icon: Truck,
                  title: "3. We Handcraft & Deliver",
                  desc: "Our vetted artisans craft, inspect, and ship your framed piece safely to your door.",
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

        {/* Curated Collections */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="font-serif text-3xl font-semibold text-[#232629]">
                Curated Collections
              </h2>
              <p className="mt-1 text-sm text-[#5C5852]">
                Every moulding is personally vetted for corner precision, wood grain, and finish.
              </p>
            </div>
            <Link
              href="/gallery"
              className="hidden items-center gap-1 text-sm font-semibold text-[#232629] hover:text-[#8C735B] sm:inline-flex"
            >
              View All Frames <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => {
              const lowestPrice = Math.min(...product.variants.map((v) => v.sellingPrice));
              return (
                <div
                  key={product.id}
                  className="group overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white transition hover:shadow-md"
                >
                  <Link
                    href={`/gallery/${product.slug}`}
                    className="block aspect-[4/3] overflow-hidden bg-[#EFEAE2] p-6"
                  >
                    <div
                      className="mx-auto flex h-full w-4/5 items-center justify-center bg-[#F5F1E8] p-3 shadow-md transition duration-300 group-hover:scale-[1.03]"
                      style={{ border: `10px solid ${product.colourHex}` }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  </Link>
                  <div className="p-4">
                    <h3 className="text-sm font-semibold text-[#232629]">
                      {product.name}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#6E6962]">
                      {product.material} • {product.style}
                    </p>
                    <div className="mt-3 flex items-center justify-between">
                      <span className="text-sm font-semibold text-[#232629]">
                        From {formatNgn(lowestPrice)}
                      </span>
                      <Link
                        href={`/gallery/${product.slug}`}
                        className="text-xs font-medium text-[#8C735B] underline underline-offset-4 hover:text-[#232629]"
                      >
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Trust & Verified Reviews */}
        <section className="border-t border-[#DDD4C7] bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
              {CUSTOMER_REVIEWS.map((rev) => (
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
      </main>

      <Footer />
    </div>
  );
}
