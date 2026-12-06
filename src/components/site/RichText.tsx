import { Fragment, type ReactNode } from "react";

/*
 * Shows text written in the admin panel's editor.
 * Supports a small, safe set of formatting:
 *   blank line   → new paragraph
 *   ## Heading   → sub-heading
 *   - item       → bullet list
 *   **bold**, *italic*, [link text](https://…)
 * No HTML is ever inserted, so text can't break the page.
 */

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyBase}-${i++}`;
    if (m[2]) out.push(<strong key={key} className="font-semibold text-ink">{m[2]}</strong>);
    else if (m[3]) out.push(<em key={key}>{m[3]}</em>);
    else if (m[4] && m[5])
      out.push(
        <a key={key} href={m[5]} target="_blank" rel="noopener noreferrer" className="underline decoration-accent underline-offset-4 hover:text-ink">
          {m[4]}
        </a>,
      );
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function RichText({ text, className }: { text: string | null | undefined; className?: string }) {
  if (!text?.trim()) return null;
  const blocks = text.replace(/\r\n/g, "\n").split(/\n\s*\n/);
  return (
    <div className={className ?? "space-y-5 text-base leading-[1.8] text-ink-soft"}>
      {blocks.map((block, bi) => {
        const lines = block.split("\n").filter((l) => l.trim() !== "");
        if (lines.length === 0) return null;
        if (lines.every((l) => /^\s*[-*]\s+/.test(l))) {
          return (
            <ul key={bi} className="space-y-2">
              {lines.map((l, li) => (
                <li key={li} className="flex gap-3">
                  <span aria-hidden className="mt-[0.7em] size-1.5 shrink-0 rounded-full bg-accent" />
                  <span>{inline(l.replace(/^\s*[-*]\s+/, ""), `${bi}-${li}`)}</span>
                </li>
              ))}
            </ul>
          );
        }
        if (lines.length === 1 && /^#{2,3}\s+/.test(lines[0])) {
          return (
            <h3 key={bi} className="pt-2 font-display text-2xl uppercase text-ink">
              {lines[0].replace(/^#{2,3}\s+/, "")}
            </h3>
          );
        }
        return (
          <p key={bi}>
            {lines.map((l, li) => (
              <Fragment key={li}>
                {li > 0 && <br />}
                {inline(l, `${bi}-${li}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
