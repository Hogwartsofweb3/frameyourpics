"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

function SignupFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/account/orders";

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccessMsg("");

    if (!isSupabaseConfigured()) {
      setError(
        "Account registration is not configured yet. Please connect Supabase in your environment settings to enable sign-up."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: authErr } = await supabase!.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(nextPath)}`,
        },
      });
      if (authErr) {
        setError(authErr.message);
        return;
      }
      if (data.session) {
        router.push(nextPath);
        router.refresh();
      } else {
        setSuccessMsg(
          "Account created! Please check your email inbox and click the confirmation link to activate your account."
        );
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleSignUp() {
    setError("");
    if (!isSupabaseConfigured()) {
      setError(
        "Google Sign-Up is not configured yet. Please connect Supabase and enable the Google OAuth provider to continue."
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
      setError("Could not start Google Sign-Up. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="rounded-2xl border border-[#DDD4C7] bg-white p-6 shadow-sm sm:p-8">
      <h1 className="font-serif text-3xl font-semibold text-[#232629]">
        Create Account
      </h1>
      <p className="mt-1.5 text-sm text-[#5C5852]">
        Create your FrameYourPics account to save photos, check out, and track orders.
      </p>

      {error && (
        <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      {successMsg && (
        <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-medium text-emerald-800">
          {successMsg}
        </div>
      )}

      <button
        type="button"
        disabled={loading}
        onClick={handleGoogleSignUp}
        className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full border border-[#DDD4C7] bg-white py-3 text-xs font-semibold text-[#232629] transition hover:bg-[#F9F7F3] disabled:opacity-60"
      >
        <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#232629] text-[10px] font-bold text-white">
          G
        </span>
        Continue with Google
      </button>

      <div className="my-5 flex items-center gap-3 text-[11px] text-[#8C847B]">
        <div className="h-px flex-1 bg-[#EFEAE2]" />
        <span>or sign up with email</span>
        <div className="h-px flex-1 bg-[#EFEAE2]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-[#4A4D50]">
            Full Name
          </label>
          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Your full name"
            className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
          />
        </div>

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
          <label className="block text-xs font-medium text-[#4A4D50]">
            Password
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-[#232629] py-3 text-sm font-medium text-white transition hover:bg-[#3A3E42] disabled:opacity-60"
        >
          {loading ? "Creating account..." : "Create Account"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-[#5C5852]">
        Already have an account?{" "}
        <Link
          href={`/auth/login${nextPath !== "/account/orders" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
          className="font-semibold text-[#232629] underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10 sm:py-14">
        <Suspense
          fallback={
            <div className="rounded-2xl border border-[#DDD4C7] bg-white p-8 text-center text-xs text-[#6E6962]">
              Loading sign-up...
            </div>
          }
        >
          <SignupFormInner />
        </Suspense>
      </main>
      <Footer />
    </div>
  );
}
