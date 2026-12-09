"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { cn } from "@/lib/utils";

const ADMIN_TABS = [
  { href: "/admin", label: "Overview", exact: true },
  { href: "/admin/orders", label: "Orders" },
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

  return (
    <div className="min-h-screen bg-[#F9F7F3] text-[#232629]">
      <Navbar />

      <div className="border-b border-[#DDD4C7] bg-[#F5F1EA]">
        <div className="mx-auto flex max-w-7xl items-center justify-between overflow-x-auto px-4 sm:px-6 lg:px-8">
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

          <span className="hidden rounded-full bg-[#EFEAE2] px-3 py-1 text-xs font-medium text-[#6E6962] xl:inline-block">
            Internal Ops Console
          </span>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </main>
    </div>
  );
}
