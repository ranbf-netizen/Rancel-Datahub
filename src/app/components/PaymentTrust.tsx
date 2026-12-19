// "Secured by Paystack" badge and the logos of the payment methods we accept.
const METHODS = [
  { name: "MTN MoMo", src: "/images/payments/mtn-momo.png" },
  { name: "Telecel Cash", src: "/images/payments/telecel-cash.png" },
  { name: "AT Money", src: "/images/payments/at-money.png" },
  { name: "Visa", src: "/images/payments/visa.svg" },
  { name: "Mastercard", src: "/images/payments/mastercard.svg" },
];

const tile = "h-7 w-[46px] rounded-md border border-ink/10 bg-white object-cover shadow-sm";

export default function PaymentTrust({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-col items-center gap-2.5 sm:flex-row sm:gap-4 ${className}`}>
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink/60">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5" aria-hidden="true">
          <rect x="4" y="11" width="16" height="10" rx="2" />
          <path d="M8 11V7a4 4 0 1 1 8 0v4" />
        </svg>
        Secured by
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/payments/paystack.svg" alt="Paystack" width={100} height={60} loading="lazy" className={tile} />
      </span>
      <ul className="flex items-center gap-1.5" aria-label="Accepted payment methods">
        {METHODS.map((m) => (
          <li key={m.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={m.src} alt={m.name} title={m.name} width={100} height={60} loading="lazy" className={tile} />
          </li>
        ))}
      </ul>
    </div>
  );
}
