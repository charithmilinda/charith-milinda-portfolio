"use client";

import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { deleteInquiries, setInquiryStatus } from "@/actions/admin/inquiries";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Badge, Notice } from "@/components/ui/form";
import { dateTime, shortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export type Inquiry = {
  id: string;
  name: string;
  email: string;
  company: string | null;
  subject: string;
  message: string;
  status: "new" | "read" | "replied" | "archived";
  created_at: string;
};

const TABS = [
  { key: "inbox", label: "Inbox" },
  { key: "new", label: "Unread" },
  { key: "replied", label: "Replied" },
  { key: "archived", label: "Archived" },
  { key: "all", label: "All" },
];

export function Inbox({
  inquiries,
  filter,
  openId,
  newCount,
  archivedCount,
}: {
  inquiries: Inquiry[];
  filter: string;
  openId: string | null;
  newCount: number;
  archivedCount: number;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(openId ?? inquiries[0]?.id ?? null);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [, startTransition] = useTransition();
  const selected = inquiries.find((i) => i.id === selectedId) ?? null;

  // Opening an unread message marks it as read.
  useEffect(() => {
    if (selected?.status === "new") {
      const id = selected.id;
      startTransition(async () => {
        await setInquiryStatus([id], "read");
      });
    }
  }, [selected?.id, selected?.status]);

  const run = (fn: () => Promise<{ ok?: string; error?: string }>) =>
    startTransition(async () => {
      const r = await fn();
      setMessage(r.error ? { tone: "error", text: r.error } : r.ok ? { tone: "ok", text: r.ok } : null);
    });

  return (
    <div className="flex flex-col gap-5">
      <nav className="flex gap-1 overflow-x-auto border-b border-line" aria-label="Filter messages">
        {TABS.map((t) => (
          <Link
            key={t.key}
            href={t.key === "inbox" ? "/admin/inquiries" : `/admin/inquiries?status=${t.key}`}
            aria-current={filter === t.key ? "page" : undefined}
            className={cn("-mb-px shrink-0 border-b-2 px-3.5 py-3 text-sm", filter === t.key ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink")}
          >
            {t.label}
            {t.key === "new" && newCount ? <span className="ml-2 bg-accent px-1.5 text-[11px] text-white">{newCount}</span> : null}
            {t.key === "archived" && archivedCount ? <span className="ml-2 text-faint">{archivedCount}</span> : null}
          </Link>
        ))}
      </nav>

      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

      {inquiries.length === 0 ? (
        <p className="border border-line bg-panel px-6 py-14 text-center text-muted">
          {filter === "inbox" || filter === "all" ? "No messages yet. They'll appear here when someone uses your contact form." : "Nothing here."}
        </p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[minmax(280px,380px)_1fr]">
          <ul className="flex max-h-[75vh] flex-col overflow-y-auto border border-line bg-panel">
            {inquiries.map((m) => (
              <li key={m.id} className="border-b border-[#1c1c1c] last:border-0">
                <button
                  type="button"
                  onClick={() => setSelectedId(m.id)}
                  aria-current={m.id === selectedId ? "true" : undefined}
                  className={cn("flex w-full flex-col gap-1 border-l-2 px-4 py-3.5 text-left hover:bg-[#161616]", m.id === selectedId ? "border-accent bg-[#161616]" : "border-transparent")}
                >
                  <span className="flex items-center justify-between gap-3">
                    <span className={cn("truncate text-sm", m.status === "new" && "font-semibold")}>
                      {m.status === "new" ? <span className="mr-2 inline-block size-2 rounded-full bg-accent" aria-label="Unread" /> : null}
                      {m.name}
                    </span>
                    <span className="shrink-0 text-xs text-faint">{shortDate(m.created_at)}</span>
                  </span>
                  <span className="truncate text-sm text-muted">{m.subject}</span>
                </button>
              </li>
            ))}
          </ul>

          {selected ? (
            <article className="flex flex-col gap-5 border border-line bg-panel p-5 md:p-7">
              <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-5">
                <div className="min-w-0">
                  <h2 className="text-xl font-semibold break-words">{selected.subject}</h2>
                  <p className="mt-2 text-sm text-muted">
                    From <span className="text-ink">{selected.name}</span>
                    {selected.company ? <> · {selected.company}</> : null} ·{" "}
                    <a href={`mailto:${selected.email}`} className="text-ink underline underline-offset-4">
                      {selected.email}
                    </a>
                  </p>
                  <p className="mt-1 text-[13px] text-faint">{dateTime(selected.created_at)}</p>
                </div>
                <Badge tone={selected.status === "archived" ? "archived" : selected.status}>{selected.status === "new" ? "unread" : selected.status}</Badge>
              </header>
              <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-ink-soft">{selected.message}</p>
              <div className="flex flex-wrap gap-2.5 border-t border-line pt-5">
                <Button asChild variant="primary">
                  <a
                    href={`mailto:${selected.email}?subject=${encodeURIComponent(`Re: ${selected.subject}`)}`}
                    onClick={() => {
                      if (selected.status !== "replied") run(() => setInquiryStatus([selected.id], "replied"));
                    }}
                  >
                    <AdminIcon name="mail" /> Reply by email
                  </a>
                </Button>
                {selected.status !== "replied" ? (
                  <Button variant="outline" onClick={() => run(() => setInquiryStatus([selected.id], "replied"))}>
                    <AdminIcon name="check" /> Mark as replied
                  </Button>
                ) : null}
                {selected.status !== "new" ? (
                  <Button variant="ghost" onClick={() => run(() => setInquiryStatus([selected.id], "new"))}>
                    Mark as unread
                  </Button>
                ) : null}
                {selected.status !== "archived" ? (
                  <Button variant="ghost" onClick={() => run(() => setInquiryStatus([selected.id], "archived"))}>
                    <AdminIcon name="archive" /> Archive
                  </Button>
                ) : (
                  <Button variant="ghost" onClick={() => run(() => setInquiryStatus([selected.id], "read"))}>
                    <AdminIcon name="restore" /> Move to inbox
                  </Button>
                )}
                <Confirm
                  title="Delete message?"
                  description={`The message from ${selected.name} will be deleted for good. This can't be undone.`}
                  confirmLabel="Yes, delete"
                  onConfirm={async () => {
                    const r = await deleteInquiries([selected.id]);
                    setMessage(r.error ? { tone: "error", text: r.error } : { tone: "ok", text: r.ok ?? "" });
                    if (!r.error) setSelectedId(null);
                  }}
                >
                  <Button variant="danger" className="ml-auto">
                    <AdminIcon name="trash" /> Delete…
                  </Button>
                </Confirm>
              </div>
            </article>
          ) : (
            <p className="border border-line bg-panel px-6 py-14 text-center text-muted">Choose a message to read it.</p>
          )}
        </div>
      )}
    </div>
  );
}
