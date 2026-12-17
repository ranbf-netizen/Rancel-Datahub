// Small coloured status label used in the "Your orders" lists on the
// Boosting and SMS numbers pages. It reads the raw status text from the
// provider (e.g. "In progress", "COMPLETED", "FAILED: no numbers") and
// picks a colour from the words in it.
export default function OrderStatusPill({ status }: { status: string }) {
  const raw = (status || "").trim();
  const s = raw.toLowerCase();

  let tone = "bg-primary/10 text-primary"; // in progress / waiting
  let label = raw;

  if (/complete|received|success|delivered/.test(s)) tone = "bg-ghGreen/10 text-ghGreen";
  else if (/fail|cancel|refund|expire|error/.test(s)) tone = "bg-ghRed/10 text-ghRed";
  else if (/await|unpaid|pending payment/.test(s)) tone = "bg-mist text-slate";
  else if (/partial/.test(s)) tone = "bg-mtn/20 text-[#8A6D00]";

  // Provider failures come through as "FAILED: <reason>"; show just the word.
  if (label.includes(":")) label = label.split(":")[0];
  if (!label) label = "Processing";
  // "IN_PROGRESS" / "WAITING" -> "In progress" / "Waiting"
  if (label === label.toUpperCase()) {
    label = label.replace(/_/g, " ").toLowerCase();
    label = label.charAt(0).toUpperCase() + label.slice(1);
  }

  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone}`}>
      {label}
    </span>
  );
}
