"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ExternalLink, LogOut } from "lucide-react";
import { useStore } from "@/context/store-context";
import { cn } from "@/lib/utils";
import AdminLoginPage from "@/app/admin/login/page";

const ADMIN_TABS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/orders", label: "Orders & HD Files" },
  { href: "/admin/catalogue", label: "Catalogue (33)", exact: true },
  { href: "/admin/catalogue/options", label: "Mat & Glass" },
  { href: "/admin/suppliers", label: "Suppliers & Ledger" },
  { href: "/admin/shipments", label: "Shipments" },
  { href: "/admin/issues", label: "Issues & Refunds" },
  { href: "/admin/settings", label: "Settings & Audit" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useStore();

  // Dedicated standalone login route or gate when user is not admin/staff
  const isAuthorizedStaff = user?.role === "admin" || user?.role === "staff";
  if (pathname === "/admin/login" || !isAuthorizedStaff) {
    return <AdminLoginPage />;
  }

  return (
    <div className="min-h-screen bg-[#F9F7F3] text-[#232629]">
      {/* Dedicated Standalone Admin Header (Separate from Customer Storefront) */}
      <header className="border-b border-[#DDD4C7] bg-[#EFEAE2]">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/brand/logo-horizontal.png"
              alt="FrameYourPics"
              className="h-7 w-auto object-contain"
            />
            <span className="hidden h-4 w-px bg-[#CFC5B6] sm:inline-block" />
            <span className="hidden text-xs font-semibold text-[#5C5852] sm:inline-block">
              Admin &amp; Operations
            </span>
            <span className="hidden rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#8C735B] sm:inline-block">
              {user.role}
            </span>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="hidden text-[#5C5852] md:inline">
              {user.fullName} ({user.email})
            </span>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1 rounded-full border border-[#CFC5B6] bg-white px-3 py-1.5 font-medium text-[#232629] hover:bg-[#F9F7F3]"
            >
              Customer Store <ExternalLink className="h-3 w-3" />
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                router.push("/admin/login");
              }}
              className="inline-flex items-center gap-1 rounded-full bg-[#232629] px-3.5 py-1.5 font-semibold text-white hover:bg-[#3A3E42]"
            >
              <LogOut className="h-3 w-3" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Warm-Beige Top-Tab Admin Navigation */}
      <div className="border-b border-[#DDD4C7] bg-[#F5F1EA]">
        <div className="mx-auto flex max-w-7xl items-center overflow-x-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex items-center gap-5" aria-label="Admin sections">
            {ADMIN_TABS.map((tab) => {
              const active = tab.exact
                ? pathname === tab.href
                : pathname === tab.href || pathname.startsWith(`${tab.href}/`);
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={cn(
                    "whitespace-nowrap border-b-2 py-3.5 text-xs font-semibold transition-colors sm:text-sm",
                    active
                      ? "border-[#232629] text-[#232629]"
                      : "border-transparent text-[#6E6962] hover:border-[#C7BEB0] hover:text-[#232629]"
                  )}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
