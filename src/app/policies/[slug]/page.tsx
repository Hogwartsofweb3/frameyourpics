import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const POLICY_CONTENT: Record<string, { title: string; body: string[] }> = {
  returns: {
    title: "Returns & Damages Policy",
    body: [
      "Because custom framed prints are made to your exact photograph and selected specifications, orders cannot be returned for change of mind once production begins.",
      "If your frame arrives damaged in transit or does not match the specifications confirmed on your order, please report the issue through your My Orders page with photo details so our team can review and resolve it with you.",
      "Detailed replacement and refund terms are currently being finalized and will be published here.",
    ],
  },
  privacy: {
    title: "Privacy Policy & Photo Security",
    body: [
      "Your personal photographs are treated as private. FrameYourPics stores uploaded originals in private, encrypted cloud storage.",
      "Original print files are never publicly accessible. Partner workshops only receive temporary, expiring links strictly for printing and framing your order.",
      "You can delete any saved photograph from your Account Library at any time.",
    ],
  },
  terms: {
    title: "Terms of Service",
    body: [
      "FrameYourPics (frameyourpics.com) is the seller of record for frames and framed prints ordered on this platform.",
      "All orders are priced in Nigerian Naira (NGN), with applicable VAT and delivery fees shown clearly at checkout before payment.",
      "By uploading a photograph, you confirm that you hold the rights or permission to print and frame the image.",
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
