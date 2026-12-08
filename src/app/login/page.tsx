"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Loader2, Eye, EyeOff } from "lucide-react";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <LoginPageInner />
    </Suspense>
  );
}

function LoginPageInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") || "/";

  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ emailOrPhone, password }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong.");
      return;
    }
    router.push(next);
    router.refresh();
  }

  const inputClass = "field";
  const labelClass = "label";

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-start justify-center bg-mist px-5 py-12 sm:items-center sm:py-16 lg:min-h-[calc(100vh-4rem)]">
      <div className="w-full max-w-[400px] rounded-xl border border-border bg-white p-6 sm:p-8">
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-ink">Log in</h1>
        <p className="mt-1 text-[15px] text-slate">Welcome back</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-id" className={labelClass}>Email or phone</label>
            <input
              id="login-id"
              autoComplete="username"
              className={inputClass}
             
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="login-pw" className={labelClass}>Password</label>
            <div className="relative">
              <input
                id="login-pw"
                autoComplete="current-password"
                className={inputClass + " pr-11"}
               
                type={showPw ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/50 hover:text-ink"
                aria-label={showPw ? "Hide password" : "Show password"}
              >
                {showPw ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>
          {error && <p className="rounded-lg border border-[#F3C6C2] bg-[#FDF3F2] px-3 py-2 text-sm text-[#B42318]" role="alert">{error}</p>}
          <button className="btn-primary w-full !py-3" disabled={loading}>
  {loading ? <Loader2 size={18} className="animate-spin" /> : <>Log in</>}
</button>
        </form>

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-slate">
          Don&rsquo;t have an account?{" "}
          <Link href="/register" className="font-medium text-primary hover:underline">Create one</Link>
        </p>
      </div>
    </div>
  );
}