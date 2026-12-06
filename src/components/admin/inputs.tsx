"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form";
import { cn } from "@/lib/utils";
import { useMarkDirty } from "@/components/admin/forms";

/**
 * A list you can add to and remove from (responsibilities, tools, features…).
 * It's sent with the form as one item per line.
 */
export function ListInput({
  name,
  id,
  initial,
  placeholder,
  addLabel = "Add",
  chips = false,
  max = 40,
  maxLength = 300,
  onChange,
}: {
  name: string;
  id?: string;
  initial: string[];
  placeholder: string;
  addLabel?: string;
  chips?: boolean;
  max?: number;
  maxLength?: number;
  onChange?: () => void;
}) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState("");
  const contextDirty = useMarkDirty();
  onChange ??= contextDirty;

  function add() {
    const value = draft.trim().replace(/\s*\n\s*/g, " ");
    if (!value || items.length >= max) return;
    setItems([...items, value]);
    setDraft("");
    onChange?.();
  }
  function remove(i: number) {
    setItems(items.filter((_, j) => j !== i));
    onChange?.();
  }
  function onKey(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      add();
    }
  }

  return (
    <div className="flex flex-col gap-2.5">
      <input type="hidden" name={name} value={items.join("\n")} />
      {items.length ? (
        <ul className={cn(chips ? "flex flex-wrap gap-2" : "flex flex-col gap-2")}>
          {items.map((item, i) => (
            <li
              key={`${item}-${i}`}
              className={cn(
                "flex items-center gap-2 border border-line bg-bg text-sm",
                chips ? "py-1 pr-1 pl-3" : "justify-between py-2 pr-2 pl-3.5",
              )}
            >
              <span className="min-w-0 break-words">{item}</span>
              <button type="button" onClick={() => remove(i)} className="flex size-7 shrink-0 items-center justify-center text-muted hover:text-accent" aria-label={`Remove ${item}`}>
                <AdminIcon name="close" className="size-4" />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      <div className="flex gap-2">
        <Input id={id} value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} placeholder={placeholder} maxLength={maxLength} />
        <Button type="button" variant="outline" onClick={add} disabled={!draft.trim() || items.length >= max}>
          <AdminIcon name="plus" /> {addLabel}
        </Button>
      </div>
    </div>
  );
}

/** Label / value rows for technical specifications. Sent as "Label: value" lines. */
export function SpecsInput({ name, initial, onChange }: { name: string; initial: { label: string; value: string }[]; onChange?: () => void }) {
  return (
    <PairsInput
      name={name}
      initial={initial.map((r) => ({ a: r.label, b: r.value }))}
      separator=":"
      placeholders={["e.g. Stand size", "e.g. 12 m × 8 m"]}
      names={["Specification", "value"]}
      maxLengths={[80, 200]}
      addLabel="Add specification"
      onChange={onChange}
    />
  );
}

/** Name + web address rows (other social links). Sent as "Name|https://…" lines. */
export function LinksInput({ name, initial }: { name: string; initial: { label: string; url: string }[] }) {
  return (
    <PairsInput
      name={name}
      initial={initial.map((r) => ({ a: r.label, b: r.url }))}
      separator="|"
      placeholders={["e.g. Instagram", "https://…"]}
      names={["Link", "web address"]}
      maxLengths={[40, 300]}
      addLabel="Add link"
    />
  );
}

function PairsInput({
  name,
  initial,
  separator,
  placeholders,
  names,
  maxLengths,
  addLabel,
  onChange,
}: {
  name: string;
  initial: { a: string; b: string }[];
  separator: string;
  placeholders: [string, string];
  names: [string, string];
  maxLengths: [number, number];
  addLabel: string;
  onChange?: () => void;
}) {
  const contextDirty = useMarkDirty();
  const changed = onChange ?? contextDirty;
  const [rows, setRows] = useState(initial.length ? initial : [{ a: "", b: "" }]);
  const set = (i: number, patch: Partial<{ a: string; b: string }>) => {
    setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
    changed();
  };
  const serialised = rows
    .filter((r) => r.a.trim())
    .map((r) => `${r.a.split(separator).join(" ").trim()}${separator === ":" ? ": " : separator}${r.b.trim()}`)
    .join("\n");
  return (
    <div className="flex flex-col gap-2">
      <input type="hidden" name={name} value={serialised} />
      {rows.map((row, i) => (
        <div key={i} className="grid grid-cols-[1fr_1.4fr_auto] gap-2">
          <Input aria-label={`${names[0]} ${i + 1} name`} placeholder={placeholders[0]} value={row.a} maxLength={maxLengths[0]} onChange={(e) => set(i, { a: e.target.value })} />
          <Input aria-label={`${names[0]} ${i + 1} ${names[1]}`} placeholder={placeholders[1]} value={row.b} maxLength={maxLengths[1]} onChange={(e) => set(i, { b: e.target.value })} />
          <button
            type="button"
            className="flex size-11 items-center justify-center text-muted hover:text-accent"
            aria-label={`Remove ${names[0].toLowerCase()} ${i + 1}`}
            onClick={() => {
              setRows(rows.length > 1 ? rows.filter((_, j) => j !== i) : [{ a: "", b: "" }]);
              changed();
            }}
          >
            <AdminIcon name="close" className="size-4" />
          </button>
        </div>
      ))}
      <Button type="button" variant="ghost" size="sm" className="self-start" onClick={() => setRows([...rows, { a: "", b: "" }])}>
        <AdminIcon name="plus" /> {addLabel}
      </Button>
    </div>
  );
}

/**
 * A text box with simple formatting buttons. Formatting is written as plain text marks
 * (**bold**, *italic*, ## heading, - list) which the website turns into styled text.
 */
export function RichTextArea({
  name,
  id,
  defaultValue,
  maxLength,
  rows = 10,
  placeholder,
}: {
  name: string;
  id?: string;
  defaultValue?: string | null;
  maxLength: number;
  rows?: number;
  placeholder?: string;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);

  function apply(kind: "bold" | "italic" | "heading" | "list" | "link") {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: start, selectionEnd: end, value } = el;
    const selected = value.slice(start, end);
    let insert = selected;
    if (kind === "bold") insert = `**${selected || "bold text"}**`;
    if (kind === "italic") insert = `*${selected || "italic text"}*`;
    if (kind === "link") insert = selected ? `${selected} (https://)` : "https://";
    if (kind === "heading" || kind === "list") {
      const prefix = kind === "heading" ? "## " : "- ";
      const text = selected || (kind === "heading" ? "Heading" : "List item");
      insert = text
        .split("\n")
        .map((l) => (l.startsWith(prefix) ? l : prefix + l))
        .join("\n");
      if (start > 0 && value[start - 1] !== "\n") insert = `\n${insert}`;
    }
    el.focus();
    el.setRangeText(insert, start, end, "end");
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  const tools: { kind: Parameters<typeof apply>[0]; label: string; text: string }[] = [
    { kind: "bold", label: "Bold", text: "B" },
    { kind: "italic", label: "Italic", text: "I" },
    { kind: "heading", label: "Heading", text: "H2" },
    { kind: "list", label: "Bulleted list", text: "• List" },
    { kind: "link", label: "Link", text: "Link" },
  ];

  return (
    <div className="border border-line focus-within:border-accent">
      <div className="flex flex-wrap gap-1 border-b border-line bg-panel p-1.5" role="toolbar" aria-label="Formatting">
        {tools.map((t) => (
          <button
            key={t.kind}
            type="button"
            onClick={() => apply(t.kind)}
            title={t.label}
            aria-label={t.label}
            className={cn("min-w-9 px-2.5 py-1.5 text-[13px] text-ink-soft hover:bg-[#1c1c1c] hover:text-ink", t.kind === "bold" && "font-bold", t.kind === "italic" && "italic")}
          >
            {t.text}
          </button>
        ))}
      </div>
      <Textarea
        ref={ref}
        id={id}
        name={name}
        defaultValue={defaultValue ?? ""}
        maxLength={maxLength}
        rows={rows}
        placeholder={placeholder}
        className="border-0 focus:border-0"
      />
    </div>
  );
}

/** A text box that shows "12 / 160" under it. */
export function CountedInput({
  value,
  onChange,
  max,
  multiline,
  ...props
}: {
  value: string;
  onChange: (v: string) => void;
  max: number;
  multiline?: boolean;
  id?: string;
  name: string;
  placeholder?: string;
  "aria-invalid"?: boolean;
}) {
  const over = value.length > max;
  return (
    <div className="flex flex-col gap-1.5">
      {multiline ? (
        <Textarea {...props} value={value} onChange={(e) => onChange(e.target.value)} className="min-h-24" />
      ) : (
        <Input {...props} value={value} onChange={(e) => onChange(e.target.value)} />
      )}
      <span className={cn("self-end text-xs", over ? "text-[#ff8a94]" : "text-faint")}>
        {value.length} / {max} characters
      </span>
    </div>
  );
}
