import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-[#DDD4C7] bg-[#EFEAE2] text-[#232629]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2 text-base font-semibold">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded border-2 border-[#232629] text-[10px] font-bold">
              FP
            </span>
            <span>FrameYourPics</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">
            Curated, artisan-handcrafted custom photo frames delivered across
            Lagos, Owerri, and nationwide in Nigeria.
          </p>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C735B]">
            Shop &amp; Studio
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-[#4A4D50]">
            <li>
              <Link href="/studio" className="hover:text-[#232629]">
                Upload &amp; Frame a Photo
              </Link>
            </li>
            <li>
              <Link href="/gallery" className="hover:text-[#232629]">
                Curated Frame Gallery
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#232629]">
                Our Craft &amp; Story
              </Link>
            </li>
            <li>
              <Link href="/account/orders" className="hover:text-[#232629]">
                Track Your Order
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C735B]">
            Customer Care
          </h3>
          <ul className="mt-3 space-y-2 text-sm text-[#4A4D50]">
            <li>
              <Link href="/help" className="hover:text-[#232629]">
                Help Centre &amp; FAQs
              </Link>
            </li>
            <li>
              <Link href="/policies/returns" className="hover:text-[#232629]">
                48-Hour Remake Guarantee
              </Link>
            </li>
            <li>
              <Link href="/policies/privacy" className="hover:text-[#232629]">
                Privacy Policy (NDPA 2023)
              </Link>
            </li>
            <li>
              <Link href="/policies/terms" className="hover:text-[#232629]">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#8C735B]">
            Need Help?
          </h3>
          <p className="mt-3 text-sm text-[#4A4D50]">
            Lagos Studio Hub: 12 Bishop Street, Lekki Phase 1, Lagos.
          </p>
          <p className="mt-2 text-sm text-[#4A4D50]">
            Email:{" "}
            <a
              href="mailto:support@frameyourpics.com"
              className="underline hover:text-[#232629]"
            >
              support@frameyourpics.com
            </a>
          </p>
          <p className="mt-2 text-xs text-[#736D65]">
            Secure payments powered by Paystack.
          </p>
        </div>
      </div>

      <div className="border-t border-[#DDD4C7] py-4 text-center text-xs text-[#6B665F]">
        © {new Date().getFullYear()} FrameYourPics (frameyourpics.com). All rights reserved.
      </div>
    </footer>
  );
}
