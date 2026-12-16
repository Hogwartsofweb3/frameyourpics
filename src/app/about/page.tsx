import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

export default function AboutPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />
      <main className="mx-auto max-w-4xl flex-1 px-4 py-14 sm:px-6 lg:px-8">
        <span className="rounded-full bg-[#EFEAE2] px-3 py-1 text-xs font-medium text-[#8C735B]">
          About FrameYourPics
        </span>
        <h1 className="mt-4 font-serif text-4xl font-semibold text-[#232629]">
          Custom Photo Framing, Previewed Before You Order.
        </h1>
        <p className="mt-5 text-base leading-relaxed text-[#4A4D50]">
          FrameYourPics makes it simple to turn digital photographs into finished
          framed prints without guessing how the final piece will look. Choose a
          frame from our catalog, upload your photo, and preview the exact fit
          before placing your order.
        </p>
        <p className="mt-4 text-base leading-relaxed text-[#4A4D50]">
          We keep your original high-resolution photograph intact for printing,
          coordinate production directly with our partner framers, inspect
          finished orders, and arrange delivery to your address.
        </p>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-3">
          {[
            {
              title: "Live Frame Preview",
              desc: "Upload your photo on any frame page or in the studio to check proportions, mats, and finishes before paying.",
            },
            {
              title: "Print Sharpness Check",
              desc: "Every uploaded image is checked for resolution against your selected frame size before printing.",
            },
            {
              title: "Private Photo Storage",
              desc: "Your uploaded photos are stored privately and encrypted, and you can delete saved images from your account anytime.",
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
