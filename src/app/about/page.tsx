import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />
      <main className="mx-auto max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <span className="rounded-full bg-[#EFEAE2] px-3 py-1 text-xs font-medium text-[#8C735B]">
          Our Story &amp; Craft
        </span>
        <h1 className="mt-4 font-serif text-4xl font-semibold text-[#232629]">
          Gallery-Grade Framing, Made Effortless in Nigeria.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#4A4D50]">
          FrameYourPics was built to bridge the gap between your favourite digital
          photographs and the master frame makers crafting solid hardwood and
          architectural metal mouldings across Lagos and Owerri.
        </p>
        <p className="mt-4 text-base leading-relaxed text-[#4A4D50]">
          Instead of leaving you to guess how a photo will look or navigate
          inconsistent workshops, our team personally vets every moulding, calibrates
          every print file for sharpness, inspects finished frames before dispatch,
          and backs every delivery with our 48-hour damage remake guarantee.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            {
              title: "Curated Mouldings",
              desc: "Solid oak, deep walnut, brushed gold, and matte black profiles vetted for tight mitred corners.",
            },
            {
              title: "DPI Sharpness Guardrail",
              desc: "Every uploaded photograph is checked against your chosen frame size before printing.",
            },
            {
              title: "Private Photo Handling",
              desc: "Your family memories stay in private encrypted Cloudflare R2 storage under NDPA 2023.",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-[#DDD4C7] bg-white p-6"
            >
              <h2 className="text-sm font-semibold text-[#232629]">{item.title}</h2>
              <p className="mt-2 text-xs leading-relaxed text-[#5C5852]">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <Link
            href="/studio"
            className="inline-flex rounded-full bg-[#232629] px-7 py-3.5 text-sm font-semibold text-white hover:bg-[#3A3E42]"
          >
            Start Framing Your Photo
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
