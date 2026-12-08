// One status badge for every table and list: green = done, amber = waiting,
// red = problem, grey = anything else. Pass the raw status from the database;
// `label` overrides the text shown.
const GOOD = ["DELIVERED", "COMPLETED", "PAID", "SUCCESS", "SUCCESSFUL", "APPROVED", "ACTIVE", "RESOLVED"];
const WAIT = ["PROCESSING", "PENDING", "IN PROGRESS", "PARTIAL", "AWAITING PAYMENT", "QUEUED", "SUBMITTED"];
const BAD = ["FAILED", "CANCELLED", "CANCELED", "REJECTED", "REFUNDED", "SUSPENDED", "EXPIRED", "ABANDONED"];

export function statusTone(status: string): "good" | "warn" | "bad" | "muted" {
  const s = (status || "").toUpperCase().replace(/_/g, " ");
  if (GOOD.includes(s)) return "good";
  if (WAIT.includes(s)) return "warn";
  if (BAD.includes(s)) return "bad";
  return "muted";
}

const TONE: Record<string, string> = {
  good: "bg-emerald-500/10 text-emerald-700",
  warn: "bg-amber-500/15 text-amber-700",
  bad: "bg-ghRed/10 text-ghRed",
  muted: "bg-ink/[0.06] text-ink/60",
};
const DOT: Record<string, string> = {
  good: "bg-emerald-500",
  warn: "bg-amber-500",
  bad: "bg-ghRed",
  muted: "bg-ink/30",
};

export default function StatusBadge({ status, label, tone }: { status?: string; label?: string; tone?: "good" | "warn" | "bad" | "muted" }) {
  const t = tone || statusTone(status || "");
  const text = label ?? (status ? status.replace(/_/g, " ") : "—");
  return (
    <span className={`status-badge inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ${TONE[t]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[t]}`} aria-hidden="true" />
      {text.toLowerCase()}
    </span>
  );
}
