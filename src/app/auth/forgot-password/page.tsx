"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleReset(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createSupabaseBrowserClient();
        const { error: resetErr } = await supabase!.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/auth/reset-password`,
        });
        if (resetErr) {
          setError(resetErr.message);
          return;
        }
      }
      setSent(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-14">
        <div className="rounded-2xl border border-[#DDD4C7] bg-white p-8 shadow-sm">
          <h1 className="font-serif text-3xl font-semibold text-[#232629]">
            Reset Your Password
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5852]">
            Enter the email address associated with your FrameYourPics account.
          </p>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {sent ? (
            <div className="mt-6 rounded-2xl bg-emerald-50 p-5 text-xs text-emerald-800">
              <div className="flex items-center gap-2 font-semibold">
                <CheckCircle2 className="h-4 w-4" /> Password reset link sent!
              </div>
              <p className="mt-1.5 leading-relaxed">
                If an account exists for <strong>{email}</strong>, you will receive an
                email shortly with a link to set a new password.
              </p>
              <Link
                href="/auth/reset-password"
                className="mt-3 inline-block font-semibold underline"
              >
                Preview Reset Password Form →
              </Link>
            </div>
          ) : (
            <form onSubmit={handleReset} className="mt-6 space-y-4">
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

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-full bg-[#232629] py-3 text-sm font-medium text-white transition hover:bg-[#3A3E42] disabled:opacity-60"
              >
                {loading ? "Sending reset link..." : "Send Reset Link"}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-[#5C5852]">
            Remembered your password?{" "}
            <Link href="/auth/login" className="font-semibold text-[#232629] underline">
              Back to Sign In
            </Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
