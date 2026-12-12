"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Image as ImageIcon, Lock, MapPin, Package, Settings, Trash2, Upload } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { formatNgn } from "@/lib/utils";

export default function AccountLibraryPage() {
  const { user, savedPhotos, removeSavedPhoto, savedDesigns, addToCart } = useStore();
  const [mounted, setMounted] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (user) {
      setFullName(user.fullName);
      setEmail(user.email);
    }
  }, [user]);

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-10 sm:px-6 lg:px-8">
        {!mounted ? (
          <div className="rounded-2xl border border-[#DDD4C7] bg-white p-12 text-center text-xs text-[#6E6962]">
            Loading your library...
          </div>
        ) : !user ? (
          <div className="mx-auto max-w-lg rounded-3xl border border-[#DDD4C7] bg-white p-12 text-center">
            <Lock className="mx-auto h-9 w-9 text-[#8C735B]" />
            <h1 className="mt-4 font-serif text-3xl font-semibold text-[#232629]">
              Sign in to access your private library
            </h1>
            <p className="mt-2 text-sm text-[#5C5852]">
              Manage your saved HD photos, custom frame designs, and Nigerian delivery addresses securely.
            </p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/auth/login"
                className="rounded-full bg-[#232629] px-7 py-3 text-xs font-semibold text-white hover:bg-[#3A3E42]"
              >
                Sign In
              </Link>
              <Link
                href="/auth/signup"
                className="rounded-full border border-[#DDD4C7] bg-[#F9F7F3] px-7 py-3 text-xs font-semibold text-[#232629] hover:bg-[#EFEAE2]"
              >
                Create Account
              </Link>
            </div>
          </div>
        ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Charcoal Account Sidebar (Mockup #10) */}
          <aside className="lg:col-span-3">
            <div className="rounded-2xl bg-[#232629] p-3 text-white">
              <div className="space-y-1">
                <Link
                  href="/account/library"
                  className="flex items-center gap-2.5 rounded-xl bg-[#D9C7AE] px-3.5 py-2.5 text-xs font-semibold text-[#232629]"
                >
                  <ImageIcon className="h-4 w-4" /> Photo &amp; Design Library
                </Link>
                <Link
                  href="/account/orders"
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-white/80 hover:bg-white/10"
                >
                  <Package className="h-4 w-4" /> Order History
                </Link>
                <a
                  href="#addresses"
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-white/80 hover:bg-white/10"
                >
                  <MapPin className="h-4 w-4" /> Delivery Addresses
                </a>
                <a
                  href="#profile"
                  className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-medium text-white/80 hover:bg-white/10"
                >
                  <Settings className="h-4 w-4" /> Profile Settings
                </a>
              </div>
            </div>
          </aside>

          {/* Main Library Content */}
          <div className="space-y-10 lg:col-span-9">
            {/* Saved Photos */}
            <section>
              <div className="flex items-center justify-between">
                <h1 className="font-serif text-3xl font-semibold text-[#232629]">
                  Your Saved Photos
                </h1>
                <Link
                  href="/studio"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#232629] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Upload className="h-3.5 w-3.5" /> Upload New
                </Link>
              </div>
              <p className="mt-1 text-xs text-[#6E6962]">
                Stored privately in Cloudflare R2 under NDPA 2023. Delete any photo permanently at any time.
              </p>

              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {savedPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="overflow-hidden rounded-2xl border border-[#DDD4C7] bg-white p-3"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-[#EFEAE2]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={photo.previewUrl}
                        alt={photo.originalFilename}
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-2 top-2 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        {photo.widthPx} × {photo.heightPx} px
                      </span>
                    </div>
                    <p className="mt-2 truncate text-xs font-medium text-[#232629]">
                      {photo.originalFilename}
                    </p>
                    <div className="mt-2.5 flex gap-2">
                      <button
                        type="button"
                        onClick={() => removeSavedPhoto(photo.id)}
                        className="inline-flex flex-1 items-center justify-center gap-1 rounded-lg border border-[#DDD4C7] py-1.5 text-xs text-[#5C5852] hover:text-red-600"
                      >
                        <Trash2 className="h-3 w-3" /> Delete
                      </button>
                      <Link
                        href="/studio"
                        className="flex-1 rounded-lg bg-[#232629] py-1.5 text-center text-xs font-medium text-white"
                      >
                        Frame It
                      </Link>
                    </div>
                  </div>
                ))}

                {savedPhotos.length === 0 && (
                  <Link
                    href="/studio"
                    className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#CFC5B6] bg-white p-8 text-center hover:bg-[#EFEAE2]/50"
                  >
                    <Upload className="h-6 w-6 text-[#8C735B]" />
                    <span className="mt-2 text-xs font-semibold text-[#232629]">
                      + Upload Your First Photo
                    </span>
                    <span className="mt-0.5 text-[11px] text-[#6E6962]">
                      Max 50MB (JPG, PNG, HEIC, WebP)
                    </span>
                  </Link>
                )}
              </div>
            </section>

            {/* Saved Frame Designs */}
            <section>
              <h2 className="font-serif text-2xl font-semibold text-[#232629]">
                Saved Frame Designs
              </h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {savedDesigns.map((des) => (
                  <div
                    key={des.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-[#DDD4C7] bg-white p-4"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#232629]">
                        {des.productName} ({des.sizeLabel})
                      </p>
                      <p className="text-xs text-[#6E6962]">
                        {des.matName} • {des.glassName}
                      </p>
                      <p className="mt-1 text-xs font-bold text-[#232629]">
                        {formatNgn(des.unitPrice)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCart(des, 1)}
                      className="rounded-full bg-[#232629] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Order Now
                    </button>
                  </div>
                ))}
                {savedDesigns.length === 0 && (
                  <p className="text-xs text-[#6E6962]">
                    No saved designs yet. Click &ldquo;Save&rdquo; in the Framing Studio to keep configurations here.
                  </p>
                )}
              </div>
            </section>

            {/* Addresses + Profile */}
            <section id="addresses" className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-[#DDD4C7] bg-white p-6">
                <h2 className="font-serif text-xl font-semibold text-[#232629]">
                  Saved Delivery Addresses
                </h2>
                <div className="mt-4 space-y-3 text-xs">
                  <div className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] p-3.5">
                    <p className="font-semibold text-[#232629]">[Default] Home — Lagos</p>
                    <p className="mt-1 text-[#5C5852]">
                      12 Bishop Street, Lekki Phase 1, Lagos State, Nigeria
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] p-3.5">
                    <p className="font-semibold text-[#232629]">Office — Owerri</p>
                    <p className="mt-1 text-[#5C5852]">
                      45 Mbari Street, Owerri, Imo State, Nigeria
                    </p>
                  </div>
                </div>
              </div>

              <div id="profile" className="rounded-2xl border border-[#DDD4C7] bg-white p-6">
                <h2 className="font-serif text-xl font-semibold text-[#232629]">
                  Profile Settings
                </h2>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setSavedNotice(true);
                    setTimeout(() => setSavedNotice(false), 2000);
                  }}
                  className="mt-4 space-y-3"
                >
                  <div>
                    <label className="block text-xs font-medium text-[#4A4D50]">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[#4A4D50]">
                      Email Address
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#232629] py-2.5 text-xs font-semibold text-white"
                  >
                    {savedNotice ? "Saved!" : "Save Changes"}
                  </button>
                </form>
              </div>
            </section>
          </div>
        </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
