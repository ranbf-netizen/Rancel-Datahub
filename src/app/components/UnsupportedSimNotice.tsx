import { AlertTriangle } from "lucide-react";

const UNSUPPORTED = [
  "Turbonet SIM",
  "Merchant SIM",
  "EVD SIM",
  "Broadband SIM",
  "Blacklisted SIM",
  "Roaming SIM",
  "Number on a different network",
  "Wrong number",
  "Inactive number",
];

export default function UnsupportedSimNotice() {
  return (
    <div className="rounded-xl border border-[#F1D9A6] bg-[#FFFAEB] p-5">
      <div className="flex items-start gap-3">
        <AlertTriangle size={18} strokeWidth={2} className="mt-0.5 shrink-0 text-[#B45309]" />
        <div>
          <p className="text-sm font-semibold text-ink">Check the number before you pay</p>
          <p className="mt-1 text-sm leading-relaxed text-ink/75">
            Our data bundles can&rsquo;t be delivered to:
          </p>
          <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink/80">
            {UNSUPPORTED.map((item) => (
              <li key={item} className="flex items-center gap-1.5">
                <span className="h-1 w-1 rounded-full bg-ink/40" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[13px] leading-relaxed text-ink/60">
            Orders sent to any of these will fail. Refunds for these cases are handled one by one,
            so message us on WhatsApp if it happens to you.
          </p>
        </div>
      </div>
    </div>
  );
}
