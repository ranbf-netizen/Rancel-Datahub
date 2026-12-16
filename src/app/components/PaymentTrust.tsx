// "Payments secured by Paystack" line with the accepted payment methods.
export default function PaymentTrust({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 text-xs text-ink/60 ${className}`}>
      <span className="inline-flex items-center gap-1.5 font-medium">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 1 1 8 0v4" />
        </svg>
        Payments secured by Paystack
      </span>
      {["Mobile Money", "Visa", "Mastercard"].map((m) => (
        <span key={m} className="rounded-md border border-ink/15 bg-white px-2 py-0.5 font-semibold text-ink/70">
          {m}
        </span>
      ))}
    </div>
  );
}
