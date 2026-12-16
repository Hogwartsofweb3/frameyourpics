"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ShoppingCart, User, Menu, X, Upload } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/context/store-context";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/gallery", label: "Shop Frames" },
  { href: "/studio", label: "Frame Studio" },
  { href: "/about", label: "About" },
  { href: "/help", label: "Help & FAQ" },
];

export function Navbar() {
  const pathname = usePathname();
  const { cart, user } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD4C7] bg-[#EFEAE2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          href="/"
          aria-label="FrameYourPics Home"
          className="flex shrink-0 items-center"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/brand/logo-horizontal.png"
            alt="FrameYourPics"
            className="h-8 w-auto object-contain sm:h-10"
          />
        </Link>

        {/* Center Customer Nav (Zero Admin references) */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            const active =
              pathname === link.href || pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-medium transition-colors",
                  active
                    ? "text-[#232629] underline decoration-[#8C735B] decoration-2 underline-offset-8"
                    : "text-[#5C5852] hover:text-[#232629]"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Customer Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <Link
            href="/studio"
            className="hidden items-center gap-1.5 rounded-full bg-[#232629] px-4 py-1.5 text-xs font-semibold text-white transition hover:bg-[#3A3E42] sm:inline-flex"
          >
            <Upload className="h-3.5 w-3.5" />
            Frame a Photo
          </Link>

          <Link
            href="/gallery"
            aria-label="Search frames"
            className="rounded-full p-2 text-[#232629] transition hover:bg-[#E5DDD0]"
          >
            <Search className="h-4 w-4" />
          </Link>

          <Link
            href={user ? "/account/orders" : "/auth/login"}
            aria-label="Account"
            className="rounded-full p-2 text-[#232629] transition hover:bg-[#E5DDD0]"
          >
            <User className="h-4 w-4" />
          </Link>

          <Link
            href="/cart"
            aria-label="Shopping cart"
            className="relative rounded-full p-2 text-[#232629] transition hover:bg-[#E5DDD0]"
          >
            <ShoppingCart className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#232629] px-1 text-[10px] font-semibold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="rounded-full p-2 text-[#232629] transition hover:bg-[#E5DDD0] md:hidden"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#DDD4C7] bg-[#F9F7F3] px-4 py-4 md:hidden">
          <div className="flex flex-col gap-2.5">
            <Link
              href="/studio"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#232629] px-4 py-2.5 text-xs font-semibold text-white"
            >
              <Upload className="h-3.5 w-3.5" />
              Upload &amp; Frame a Photo
            </Link>
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-[#232629] hover:bg-[#EFEAE2]"
              >
                {link.label}
              </Link>
            ))}
            <Link
              href={user ? "/account/orders" : "/auth/login"}
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#232629] hover:bg-[#EFEAE2]"
            >
              {user ? "My Orders & Account" : "Sign In / Create Account"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
