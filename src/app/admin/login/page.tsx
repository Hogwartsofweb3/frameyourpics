"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Lock } from "lucide-react";
import { useStore } from "@/context/store-context";
import { createSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const { staffAccounts, loginDemo } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleAdminSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const normalized = email.trim().toLowerCase();
      if (isSupabaseConfigured()) {
        const supabase = createSupabaseBrowserClient();
        const { error: authErr } = await supabase!.auth.signInWithPassword({
          email: normalized,
          password,
        });
        if (authErr) {
          setError(authErr.message);
          return;
        }
      }

      const matchedStaff = staffAccounts.find(
        (s) => s.email.toLowerCase() === normalized && s.active
      );
      const role = matchedStaff?.role || "admin";
      const displayName =
        matchedStaff?.fullName || normalized.split("@")[0] || "Admin";

      loginDemo(normalized, displayName, role);
      router.push("/admin");
    } finally {
      setLoading(false);
    }
  }

  async function handleAdminGoogleSignIn() {
    setError("");
    if (isSupabaseConfigured()) {
      const supabase = createSupabaseBrowserClient();
      const { error: oauthErr } = await supabase!.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/admin`,
        },
      });
      if (oauthErr) setError(oauthErr.message);
      return;
    }
    loginDemo("michael@frameyourpics.com", "Michael (Admin)", "admin");
    router.push("/admin");
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#EFEAE2] px-4 py-12">
      <div className="w-full max-w-md rounded-3xl border border-[#DDD4C7] bg-white p-8 shadow-sm">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#232629] text-xs font-bold text-white">
            FP
          </span>
          <div>
            <p className="text-sm font-bold text-[#232629]">
              FrameYourPics Operations
            </p>
            <p className="text-[11px] text-[#6E6962]">
              Restricted Admin &amp; Project Management Portal
            </p>
          </div>
        </div>

        <h1 className="mt-6 font-serif text-3xl font-semibold text-[#232629]">
          Staff &amp; Admin Sign In
        </h1>
        <p className="mt-1 text-xs text-[#5C5852]">
          Authorized team access only. Sign in with Google or your workspace email.
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={handleAdminGoogleSignIn}
          className="mt-6 flex w-full items-center justify-center gap-2.5 rounded-full border border-[#DDD4C7] bg-[#F9F7F3] py-2.5 text-xs font-semibold text-[#232629] transition hover:bg-[#EFEAE2]"
        >
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#232629] text-[10px] font-bold text-white">
            G
          </span>
          Sign in with Google Workspace
        </button>

        <div className="my-5 flex items-center gap-3 text-[11px] text-[#8C847B]">
          <div className="h-px flex-1 bg-[#EFEAE2]" />
          <span>or email &amp; password</span>
          <div className="h-px flex-1 bg-[#EFEAE2]" />
        </div>

        <form onSubmit={handleAdminSignIn} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#4A4D50]">
              Staff / Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="michael@frameyourpics.com"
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
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-xl border border-[#DDD4C7] bg-[#F9F7F3] px-3.5 py-2.5 text-sm outline-none focus:border-[#232629]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#232629] py-3 text-xs font-semibold text-white transition hover:bg-[#3A3E42] disabled:opacity-60"
          >
            <Lock className="h-3.5 w-3.5" />
            {loading ? "Authenticating..." : "Enter Operations Console"}
          </button>
        </form>
      </div>
    </div>
  );
}
