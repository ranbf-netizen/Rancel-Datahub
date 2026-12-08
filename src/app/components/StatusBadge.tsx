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
  good: "bg-success/10 text-success",
  warn: "bg-[#FDF3E1] text-warning",
  bad: "bg-danger/10 text-danger",
  muted: "bg-ink/[0.06] text-ink/65",
};
const DOT: Record<string, string> = {
  good: "bg-success",
  warn: "bg-[#D97706]",
  bad: "bg-danger",
  muted: "bg-ink/30",
};

export default function StatusBadge({ status, label, tone }: { status?: string; label?: string; tone?: "good" | "warn" | "bad" | "muted" }) {
  const t = tone || statusTone(status || "");
  const raw = (label ?? (status ? status.replace(/_/g, " ") : "-")).toLowerCase();
  const text = raw.charAt(0).toUpperCase() + raw.slice(1);
  return (
    <span className={`status-badge inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 text-[12px] font-medium ${TONE[t]}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[t]}`} aria-hidden="true" />
      {text}
    </span>
  );
}
