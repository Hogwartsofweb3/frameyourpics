"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      const { error: updErr } = await supabase!.auth.updateUser({ password });
      if (updErr) {
        setError(updErr.message);
        return;
      }
    }

    setDone(true);
    setTimeout(() => router.push("/auth/login"), 1800);
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F9F7F3]">
      <Navbar />
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-14">
        <div className="rounded-2xl border border-[#DDD4C7] bg-white p-8 shadow-sm">
          <h1 className="font-serif text-3xl font-semibold text-[#232629]">
            Choose New Password
          </h1>
          <p className="mt-1.5 text-sm text-[#5C5852]">
            Enter a strong new password for your FrameYourPics account.
          </p>

          {error && (
            <div className="mt-4 rounded-lg bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {error}
            </div>
          )}

          {done ? (
            <div className="mt-6 flex items-center gap-2 rounded-2xl bg-emerald-50 p-4 text-xs font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" /> Password updated! Redirecting to sign in...
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#4A4D50]">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#4A4D50]">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="Repeat password"
                  className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-full bg-[#232629] py-3 text-sm font-medium text-white transition hover:bg-[#3A3E42]"
              >
                Update Password
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-xs text-[#5C5852]">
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
