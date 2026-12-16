"use client";

import { useState } from "react";
import { Mail, MessageCircle, Search, ShieldCheck, Star } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";

const FAQS = [
  {
    q: "How do I upload and check print quality?",
    a: "On any frame page or in the Frame Studio, upload a JPEG, PNG, HEIC, or WebP photo up to 50 MB. We automatically check the effective print resolution (DPI) for your chosen frame size while keeping your original high-resolution file intact.",
  },
  {
    q: "Where do you deliver?",
    a: "We deliver within Lagos and via interstate dispatch to major cities across Nigeria. Delivery fees and estimated timelines are shown at checkout based on your location.",
  },
  {
    q: "Can I buy an empty frame without uploading a photo?",
    a: "Yes. On any frame product page in the Shop Frames gallery, click 'Empty Frame' to order the frame, mat, and glazing without photo printing.",
  },
  {
    q: "What if there is an issue with my delivered order?",
    a: "If your frame arrives damaged or does not match your order specifications, report it from your My Orders page with details so our support team can review and assist you.",
  },
];

export default function HelpPage() {
  const { reviews, settings } = useStore();
  const [query, setQuery] = useState("");
  const cleanWa = settings.supportWhatsapp.replace(/[^0-9]/g, "");
  const hasSupportContact = Boolean(cleanWa || settings.supportEmail);

  const filteredFaqs = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-semibold text-[#232629] sm:text-4xl">
          Help Centre &amp; FAQs
        </h1>
        <p className="mt-2 text-sm text-[#5C5852]">
          Answers to common questions about photo uploads, framing options, and orders.
        </p>

        <div className="mt-8 space-y-8">
          {/* Searchable FAQs */}
          <div className="space-y-6">
            <div className="relative max-w-xl">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6962]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search help topics, FAQs..."
                className="w-full rounded-xl border border-[#DDD4C7] bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#232629]"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {filteredFaqs.map((faq) => (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-[#DDD4C7] bg-white p-5"
                >
                  <h2 className="text-sm font-semibold text-[#232629]">{faq.q}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#5C5852]">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>

            {hasSupportContact && (
              <div className="rounded-2xl border border-[#DDD4C7] bg-white p-5">
                <h2 className="text-sm font-semibold text-[#232629]">
                  Need Support?
                </h2>
                <div className="mt-3 flex flex-wrap gap-3">
                  {cleanWa && (
                    <a
                      href={`https://wa.me/${cleanWa}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-full bg-[#232629] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#3A3E42]"
                    >
                      <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                    </a>
                  )}
                  {settings.supportEmail && (
                    <a
                      href={`mailto:${settings.supportEmail}`}
                      className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DDD4C7] bg-[#F9F7F3] px-5 py-2.5 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
                    >
                      <Mail className="h-4 w-4" /> {settings.supportEmail}
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Verified Customer Reviews — shown only once real orders have reviews */}
          {reviews.length > 0 && (
            <section className="border-t border-[#DDD4C7] pt-8">
              <h2 className="font-serif text-2xl font-semibold text-[#232629]">
                Verified Customer Reviews
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
                {reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="rounded-2xl border border-[#DDD4C7] bg-white p-5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-[#232629]">
                          {rev.reviewerName}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          <ShieldCheck className="h-3 w-3" /> Verified Buyer
                        </span>
                      </div>
                      <span className="text-xs text-[#6E6962]">{rev.dateLabel}</span>
                    </div>
                    <div className="mt-2 flex items-center gap-0.5 text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, i) => (
                        <Star key={i} className="h-3.5 w-3.5 fill-current" />
                      ))}
                    </div>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#4A4D50]">
                      {rev.comment}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
