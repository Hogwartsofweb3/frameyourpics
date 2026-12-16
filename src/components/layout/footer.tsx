"use client";

import Link from "next/link";
import { useStore } from "@/context/store-context";

export function Footer() {
  const { settings } = useStore();

  return (
    <footer className="border-t border-[#DDD4C7] bg-[#EFEAE2] text-[#232629]">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-12 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" aria-label="FrameYourPics Home" className="inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-horizontal.png"
              alt="FrameYourPics"
              className="h-9 w-auto object-contain"
            />
          </Link>
          <p className="mt-3 text-sm leading-relaxed text-[#5C5852]">
            Custom photo framing and frames delivered across Nigeria. Preview
            your photo inside real frames before you order.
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
                Frame Gallery
              </Link>
            </li>
            <li>
              <Link href="/about" className="hover:text-[#232629]">
                About FrameYourPics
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
                Returns &amp; Damages Policy
              </Link>
            </li>
            <li>
              <Link href="/policies/privacy" className="hover:text-[#232629]">
                Privacy Policy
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
            Support
          </h3>
          {settings.hubAddress ? (
            <p className="mt-3 text-sm text-[#4A4D50]">{settings.hubAddress}</p>
          ) : (
            <p className="mt-3 text-sm text-[#4A4D50]">
              Have a question about sizing, photo quality, or an order?{" "}
              <Link href="/help" className="underline hover:text-[#232629]">
                Visit our Help Centre
              </Link>
              .
            </p>
          )}
          {settings.supportEmail && (
            <p className="mt-2 text-sm text-[#4A4D50]">
              Email:{" "}
              <a
                href={`mailto:${settings.supportEmail}`}
                className="underline hover:text-[#232629]"
              >
                {settings.supportEmail}
              </a>
            </p>
          )}
          <p className="mt-3 text-xs text-[#736D65]">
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
