/** Turn a supplier's error message (sometimes HTML such as
 * "<p>Pool <b>X</b>: ...</p>") into one short plain-text line that is safe to
 * store and to show in the admin or to a buyer. */
export function toPlainText(raw: unknown, max = 200): string {
  return String(raw ?? "")
    .replace(/<br\s*\/?>|<\/p>\s*<p>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}
