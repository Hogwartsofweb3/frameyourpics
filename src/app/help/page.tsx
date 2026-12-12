"use client";

import { useState } from "react";
import { Mail, MessageCircle, Search, ShieldCheck, Star } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";

const FAQS = [
  {
    q: "How do I upload and check print quality?",
    a: "In our Custom Framing Studio, upload any JPEG, PNG, HEIC, or WebP up to 50 MB. Our engine automatically calculates effective DPI for your chosen frame size (300+ DPI is gallery-grade Excellent).",
  },
  {
    q: "What are your delivery areas and timelines?",
    a: "Lagos Metro: 2–4 business days. Owerri Metro: 3–5 business days. Nationwide Interstate Waybill: 4–7 business days. Free Lekki Studio Hub pickup is also available.",
  },
  {
    q: "Can I buy an empty frame without uploading a photo?",
    a: "Yes! On any frame product page in our Shop Frames gallery, click 'Empty Frame' to order the handcrafted frame, mat, and glazing without printing.",
  },
  {
    q: "What if my frame arrives damaged in transit?",
    a: "Report any transit damage or wrong specification within 48 hours from your Order Tracking page with photos, and we will remake it at zero cost or issue a full Paystack refund.",
  },
];

export default function HelpPage() {
  const { reviews, settings } = useStore();
  const [query, setQuery] = useState("");
  const cleanWa = settings.supportWhatsapp.replace(/[^0-9]/g, "");
  const filteredFaqs = FAQS.filter(
    (f) =>
      f.q.toLowerCase().includes(query.toLowerCase()) ||
      f.a.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-semibold text-[#232629] sm:text-4xl">
          Customer Experience &amp; Support
        </h1>

        <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Verified Customer Reviews (Mockup #11) */}
          <div className="space-y-5 lg:col-span-6">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-2xl font-semibold text-[#232629]">
                What Our Customers Say
              </h2>
              <div className="text-right">
                <div className="flex items-center justify-end gap-0.5 text-amber-500">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-xs text-[#6E6962]">4.9 / 5 from verified orders</p>
              </div>
            </div>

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
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A4D50]">
                  {rev.comment}
                </p>
              </div>
            ))}
          </div>

          {/* Right: Searchable FAQs & Policies */}
          <div className="space-y-6 lg:col-span-6">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-[#232629]">
                Help Centre &amp; FAQs
              </h2>
              <div className="relative mt-3">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E6962]" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search help topics, FAQs..."
                  className="w-full rounded-xl border border-[#DDD4C7] bg-white py-2.5 pl-10 pr-4 text-sm outline-none focus:border-[#232629]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {filteredFaqs.map((faq) => (
                <div
                  key={faq.q}
                  className="rounded-2xl border border-[#DDD4C7] bg-[#EFEAE2] p-4"
                >
                  <h3 className="text-sm font-semibold text-[#232629]">{faq.q}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#5C5852]">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-[#DDD4C7] bg-white p-5">
              <h3 className="text-sm font-semibold text-[#232629]">
                Need Personal Support?
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={`https://wa.me/${cleanWa}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-[#232629] px-4 py-3 text-xs font-semibold text-white hover:bg-[#3A3E42]"
                >
                  <MessageCircle className="h-4 w-4" /> Chat on WhatsApp
                </a>
                <a
                  href={`mailto:${settings.supportEmail}`}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DDD4C7] bg-[#F9F7F3] px-4 py-3 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
                >
                  <Mail className="h-4 w-4" /> {settings.supportEmail}
                </a>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
