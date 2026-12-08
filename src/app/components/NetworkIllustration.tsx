import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Network shortcuts under the hero. Network colours only mark the network;
// the rest stays neutral.
const NETWORKS = [
  { key: "MTN", name: "MTN", mark: "bg-mtn text-[#3D3000]" },
  { key: "TELECEL", name: "Telecel", mark: "bg-telecel text-white" },
  { key: "AIRTELTIGO_ISHARE", name: "AirtelTigo", mark: "bg-airteltigo text-white" },
];

export default function NetworkIllustration() {
  return (
    <div className="grid overflow-hidden rounded-xl border border-border bg-white sm:grid-cols-3 sm:divide-x sm:divide-border">
      {NETWORKS.map((n, i) => (
        <Link
          key={n.key}
          href={`/data?network=${n.key}`}
          className={`group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-mist sm:py-5 ${i > 0 ? "border-t border-border sm:border-t-0" : ""}`}
        >
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-[13px] font-semibold ${n.mark}`}>
            {n.name.slice(0, 1)}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[15px] font-semibold text-ink">Buy {n.name} data</span>
            <span className="block text-[13px] text-slate">To any {n.name} number</span>
          </span>
          <ArrowRight size={18} strokeWidth={1.75} className="text-ink/35 transition-colors group-hover:text-ink" />
        </Link>
      ))}
    </div>
  );
}
