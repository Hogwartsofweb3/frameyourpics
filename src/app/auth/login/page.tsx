"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/account/orders";
  const callbackError = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(
    callbackError ? "Sign-in could not be completed. Please try again." : ""
  );
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!isSupabaseConfigured()) {
      setError(
        "Account authentication is not configured yet. Please connect Supabase in your environment settings to enable sign-in."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: authErr } = await supabase!.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authErr) {
        setError(authErr.message);
        return;
      }
      router.push(nextPath);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignIn() {
    setError("");
    if (!isSupabaseConfigured()) {
      setError(
        "Google Sign-In is not configured yet. Please connect Supabase and enable the Google OAuth provider to sign in."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: oauthErr } = await supabase!.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (oauthErr) {
        setError(oauthErr.message);
        setLoading(false);
      }
    } catch {
      setError("Could not start Google Sign-In. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#DDD4C7] bg-white p-6 shadow-sm sm:p-8">
      <h1 className="font-serif text-3xl font-semibold text-[#232629]">
        Sign In
      </h1>
      <p className="mt-1.5 text-sm text-[#5C5852]">
        Sign in to access your cart, checkout, saved photos, and order tracking.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleSignIn}
        className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full border border-[#DDD4C7] bg-white py-3 text-xs font-semibold text-[#232629] transition hover:bg-[#F9F7F3] disabled:opacity-60"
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

      <p className="mt-6 text-center text-xs text-[#5C5852]">
        New to FrameYourPics?{" "}
        <Link
          href={`/auth/signup${nextPath !== "/account/orders" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
          className="font-semibold text-[#232629] underline"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:py-14">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#DDD4C7] bg-white p-8 text-center text-xs text-[#6E6962]">
              Loading sign-in...
            </div>
          }
        >
          <LoginFormInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
