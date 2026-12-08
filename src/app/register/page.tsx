"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Loader2, Eye, EyeOff } from "lucide-react";
import { checkEmail } from "@/lib/validateEmail";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [emailSuggestion, setEmailSuggestion] = useState<string | null>(null);

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
    if (field === "email") {
      const result = value.trim() ? checkEmail(value) : null;
      setEmailSuggestion(result && result.valid && result.suggestion ? result.suggestion : null);
    }
  }

  function useSuggestion() {
    if (!emailSuggestion) return;
    setForm((f) => ({ ...f, email: emailSuggestion }));
    setEmailSuggestion(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    // Hard block on genuinely malformed emails before even hitting the API -
    // the server re-checks this too (never trust client-side validation alone).
    const emailResult = checkEmail(form.email);
    if (!emailResult.valid) {
      setError("That email address doesn't look valid - please double check it.");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error || "Something went wrong.");
      return;
    }
    router.push("/");
    router.refresh();
  }

  const inputClass = "field";
  const labelClass = "label";

  return (
    <div className="flex min-h-[calc(100vh-3.5rem)] items-start justify-center bg-mist px-5 py-12 sm:items-center sm:py-16 lg:min-h-[calc(100vh-4rem)]">
      <div className="w-full max-w-[400px] rounded-xl border border-border bg-white p-6 sm:p-8">
        <h1 className="text-[24px] font-semibold tracking-[-0.02em] text-ink">Create account</h1>
        <p className="mt-1 text-[15px] text-slate">Join RanCel DataHub</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className={labelClass}>Full name</label>
            <input id="reg-name" autoComplete="name" className={inputClass} value={form.name} onChange={(e) => update("name", e.target.value)} required />
          </div>
          <div>
            <label htmlFor="reg-email" className={labelClass}>Email</label>
            <input id="reg-email" autoComplete="email" className={inputClass} type="email" value={form.email} onChange={(e) => update("email", e.target.value)} required />
            {emailSuggestion && (
              <p className="mt-1.5 text-xs text-amber-700">
                Did you mean{" "}
                <button type="button" onClick={useSuggestion} className="font-semibold underline underline-offset-2">
                  {emailSuggestion}
                </button>
                ?
              </p>
            )}
          </div>
          <div>
            <label htmlFor="reg-phone" className={labelClass}>Phone number</label>
            <input id="reg-phone" type="tel" inputMode="numeric" autoComplete="tel" className={inputClass} value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="0241234567" required />
          </div>
          <div>
            <label htmlFor="reg-pw" className={labelClass}>Password</label>
            <div className="relative">
              <input
                id="reg-pw"
                autoComplete="new-password"
                className={inputClass + " pr-11"}
               
                type={showPw ? "text" : "password"}
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                required
                minLength={8}
                placeholder="At least 8 characters"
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
  {loading ? <Loader2 size={18} className="animate-spin" /> : <>Create account</>}
</button>
        </form>

        <p className="mt-6 border-t border-border pt-5 text-center text-sm text-slate">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-primary hover:underline">Log in</Link>
        </p>
      </div>
    </div>
  );
}
