"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { useStore } from "@/context/store-context";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const { loginDemo } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createSupabaseBrowserClient();
        const { error: authErr } = await supabase!.auth.signInWithPassword({
          email,
          password,
        });
        if (authErr) {
          setError(authErr.message);
          return;
        }
      }
      loginDemo(
        email || "customer@frameyourpics.com",
        email.split("@")[0] || "Customer",
        "customer"
      );
      router.push("/account/orders");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      const { error: oauthErr } = await supabase!.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/account/orders`,
        },
      });
      if (oauthErr) setError(oauthErr.message);
      return;
    }
    loginDemo("google.user@frameyourpics.com", "Adaeze O.", "customer");
    router.push("/account/orders");
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-14">
        <div className="rounded-2xl border border-[#DDD4C7] bg-white p-8 shadow-sm">
          <h1 className="font-serif text-3xl font-semibold text-[#232629]">
            Welcome Back
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5852]">
            Sign in to access your saved photos, custom frames, and live order tracking.
          </p>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGoogleSignIn}
            className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full border border-[#DDD4C7] bg-white py-2.5 text-xs font-semibold text-[#232629] transition hover:bg-[#F9F7F3]"
          >
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#232629] text-[10px] font-bold text-white">
              G
            </span>
            Continue with Google
          </button>

          <div className="my-5 flex items-center gap-3 text-[11px] text-[#8C847B]">
            <div className="h-px flex-1 bg-[#EFEAE2]" />
            <span>or sign in with email</span>
            <div className="h-px flex-1 bg-[#EFEAE2]" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#4A4D50]">
                Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-[#4A4D50]">
                  Password
                </label>
                <Link
                  href="/auth/forgot-password"
                  className="text-xs font-medium text-[#8C735B] hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-full bg-[#232629] py-3 text-sm font-medium text-white transition hover:bg-[#3A3E42] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="mt-5 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                loginDemo("michael@frameyourpics.com", "Michael", "customer");
                router.push("/account/orders");
              }}
              className="rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3 py-2 text-xs font-medium text-[#232629] hover:bg-[#EFEAE2]"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => {
                loginDemo("ops@frameyourpics.com", "Ops Lead", "admin");
                router.push("/admin");
              }}
              className="rounded-xl border border-[#DDD4C7] bg-[#EFEAE2] px-3 py-2 text-xs font-medium text-[#232629] hover:bg-[#E2D9CC]"
            >
              Demo Admin / Ops
            </button>
          </div>

          <p className="mt-6 text-center text-xs text-[#5C5852]">
            New to FrameYourPics?{" "}
            <Link href="/auth/signup" className="font-semibold text-[#232629] underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
