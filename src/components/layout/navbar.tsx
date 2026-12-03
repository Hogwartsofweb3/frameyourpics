"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ShoppingCart, User, Menu, X, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useStore } from "@/context/store-context";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { href: "/gallery", label: "Gallery" },
  { href: "/studio", label: "Custom Framing" },
  { href: "/about", label: "Our Story" },
  { href: "/help", label: "FAQ" },
];

export function Navbar() {
  const pathname = usePathname();
  const { cart, user } = useStore();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const isStaff = user?.role === "admin" || user?.role === "staff";

  return (
    <header className="sticky top-0 z-40 border-b border-[#DDD4C7] bg-[#EFEAE2]/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight text-[#232629]"
        >
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-md border-2 border-[#232629] text-xs font-bold">
            FP
          </span>
          <span>FrameYourPics</span>
        </Link>

        {/* Center Nav */}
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

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isStaff && (
            <Link
              href="/admin"
              className="hidden items-center gap-1.5 rounded-full border border-[#CFC5B6] bg-[#F9F7F3] px-3 py-1.5 text-xs font-medium text-[#232629] transition hover:bg-[#E5DDD0] sm:inline-flex"
            >
              <ShieldCheck className="h-3.5 w-3.5 text-[#8C735B]" />
              Ops Console
            </Link>
          )}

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
          <div className="flex flex-col gap-3">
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
            {isStaff && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg bg-[#EFEAE2] px-3 py-2 text-sm font-medium text-[#232629]"
              >
                Admin &amp; Ops Console
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
