import { Fragment } from "react";

// Small, safe renderer for the AI's replies: headings, bullet and numbered
// lists, bold and italic. Builds React elements, never raw HTML.
function inline(text: string, keyBase: string) {
  const out: React.ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|__(.+?)__|\*(?!\s)(.+?)\*|_(?!\s)(.+?)_/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const bold = m[1] ?? m[2];
    const ital = m[3] ?? m[4];
    if (bold !== undefined) out.push(<strong key={`${keyBase}-${i++}`} className="font-semibold text-ink">{bold}</strong>);
    else out.push(<em key={`${keyBase}-${i++}`}>{ital}</em>);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export default function Markdown({ text }: { text: string }) {
  const lines = text.replace(/\r/g, "").split("\n");
  const blocks: React.ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;

  const flush = () => {
    if (!list) return;
    const k = `l${blocks.length}`;
    const items = list.items.map((it, j) => <li key={j}>{inline(it, `${k}-${j}`)}</li>);
    blocks.push(
      list.ordered ? (
        <ol key={k} className="my-2 list-decimal space-y-1 pl-6">{items}</ol>
      ) : (
        <ul key={k} className="my-2 list-disc space-y-1 pl-6">{items}</ul>
      )
    );
    list = null;
  };

  lines.forEach((raw, idx) => {
    const t = raw.trim();
    const bullet = t.match(/^(?:[-*•])\s+(.*)$/);
    const num = t.match(/^\d+[.)]\s+(.*)$/);
    if (bullet || num) {
      const ordered = !!num;
      if (!list || list.ordered !== ordered) {
        flush();
        list = { ordered, items: [] };
      }
      list.items.push((bullet || num)![1]);
      return;
    }
    flush();
    if (!t) return;
    if (/^[-=_*]{3,}$/.test(t)) {
      blocks.push(<hr key={`h${idx}`} className="my-4 border-ink/10" />);
      return;
    }
    const heading = t.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      const level = heading[1].length;
      blocks.push(
        <p key={`t${idx}`} className={`mt-4 first:mt-0 font-semibold text-ink ${level <= 2 ? "text-lg" : "text-base"}`}>
          {inline(heading[2].replace(/\*\*/g, ""), `t${idx}`)}
        </p>
      );
      return;
    }
    blocks.push(<p key={`p${idx}`} className="my-2 first:mt-0">{inline(t, `p${idx}`)}</p>);
  });
  flush();

  return <Fragment>{blocks}</Fragment>;
}
