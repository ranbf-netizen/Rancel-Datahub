import { Wifi, Store, ShoppingBag, Sprout, Smartphone, Rocket, Ticket, Sparkles, type LucideIcon } from "lucide-react";

// One icon per product line, shared by Overview and Analytics.
export const LINE_ICON: Record<string, LucideIcon> = {
  data: Wifi,
  reseller: Store,
  shop: ShoppingBag,
  afa: Sprout,
  sms: Smartphone,
  boosting: Rocket,
  pins: Ticket,
  ai: Sparkles,
};

export type LineRow = { line: string; label: string; basis: string; revenue: number; profit: number; count: number };

export const BASIS_NOTE: Record<string, string> = {
  exact: "",
  estimate: "estimated from your markup %",
  "no-cost": "before your own cost",
};

export function money(n?: number) {
  return `GH₵ ${(n ?? 0).toLocaleString("en-GH", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export function LinesTable({ rows, empty }: { rows: LineRow[]; empty: string }) {
  if (!rows.length) return <p className="mt-3 text-sm text-slate">{empty}</p>;
  const total = rows.reduce((s, r) => s + r.revenue, 0) || 1;
  return (
    <div className="mt-3 divide-y divide-ink/5">
      {rows.map((r) => {
        const Icon = LINE_ICON[r.line] || ShoppingBag;
        return (
          <div key={r.line} className="flex items-center gap-3 py-2.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary"><Icon size={17} /></span>
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <span className="truncate text-sm font-medium">{r.label}</span>
                <span className="whitespace-nowrap text-sm font-semibold">{money(r.revenue)}</span>
              </div>
              <div className="mt-1 h-1.5 w-full rounded-full bg-mist">
                <div className="h-1.5 rounded-full bg-primary" style={{ width: `${Math.max(2, (r.revenue / total) * 100)}%` }} />
              </div>
              <div className="mt-1 flex flex-wrap justify-between gap-x-2 text-xs text-slate">
                <span className="whitespace-nowrap">{r.count} {r.count === 1 ? "sale" : "sales"}</span>
                <span className="text-right">
                  <span className="whitespace-nowrap">Profit {money(r.profit)}</span>
                  {BASIS_NOTE[r.basis] ? <span className="whitespace-nowrap text-ink/40"> · {BASIS_NOTE[r.basis]}</span> : null}
                </span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
