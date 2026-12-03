import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const POLICY_CONTENT: Record<string, { title: string; body: string[] }> = {
  returns: {
    title: "Returns & 48-Hour Damage Remake Policy",
    body: [
      "Because every custom framed print is handcrafted to your exact photo and specifications, we do not accept returns for change of mind.",
      "However, if your frame arrives damaged in transit, defective, or with incorrect specifications, report it within 48 hours of delivery with photo evidence via your My Orders page.",
      "Our operations team will immediately arrange a free remake at no extra cost or issue a full Paystack refund.",
    ],
  },
  privacy: {
    title: "Privacy Policy & Photo Security (NDPA 2023)",
    body: [
      "Your personal and family photographs are sensitive. FrameYourPics stores all uploaded originals in private, encrypted Cloudflare R2 object storage buckets.",
      "Original print files are never publicly accessible. Partner workshops only receive time-limited signed links (expiring automatically after 7 days) and are bound by strict confidentiality terms prohibiting copying or reuse.",
      "Abandoned draft uploads are automatically purged, and you may delete any saved photo from your Account Library at any time.",
    ],
  },
  terms: {
    title: "Terms of Service",
    body: [
      "FrameYourPics (frameyourpics.com) acts as the curated seller of record for all handcrafted frames and framed prints ordered on this platform.",
      "All orders are priced in Nigerian Naira (NGN), including applicable VAT (configurable, currently 7.5%) and zone-based delivery fees calculated transparently at checkout.",
      "By uploading a photograph, you confirm you hold the rights or permission to print and frame the image.",
    ],
  },
};

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const policy = POLICY_CONTENT[slug] || POLICY_CONTENT.returns;

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <h1 className="font-serif text-3xl font-semibold text-[#232629] sm:text-4xl">
          {policy.title}
        </h1>
        <div className="mt-6 space-y-4 rounded-2xl border border-[#DDD4C7] bg-white p-8 text-sm leading-relaxed text-[#4A4D50]">
          {policy.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
