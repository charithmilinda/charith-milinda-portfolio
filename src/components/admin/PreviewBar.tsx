"use client";

import Link from "next/link";
import { useState } from "react";
import { setProjectStatus } from "@/actions/admin/projects";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Badge, Notice } from "@/components/ui/form";
import { cn } from "@/lib/utils";

type Check = { ok: boolean; title: string; text: string; optional?: boolean };

export function PreviewBar({
  id,
  title,
  slug,
  status,
  isFeatured,
  categoryName,
  checks,
}: {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  isFeatured: boolean;
  categoryName: string | null;
  checks: Check[];
}) {
  const [result, setResult] = useState<{ ok?: string; error?: string } | null>(null);
  const [showChecks, setShowChecks] = useState(status !== "published");
  const ready = checks.every((c) => c.ok || c.optional);
  const note = {
    draft: "Draft — only you can see this preview.",
    published: "Published — this page is live.",
    archived: "Archived — hidden from the website.",
  }[status];

  return (
    <div className="border-b border-accent/50 bg-[#140a0b] font-sans">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-5 gap-y-3 px-5 py-3 md:px-12">
        <Link href={`/admin/projects/${id}`} className="flex items-center gap-2 text-sm text-muted hover:text-ink">
          ← Back to editing
        </Link>
        <span className="flex items-center gap-2.5 text-sm">
          <Badge tone={status}>{status}</Badge>
          <span className="hidden text-ink-soft sm:inline">{note}</span>
        </span>
        <div className="ml-auto flex flex-wrap items-center gap-2.5">
          <Button variant="ghost" size="sm" onClick={() => setShowChecks(!showChecks)} aria-expanded={showChecks}>
            {showChecks ? "Hide checklist" : "Show checklist"}
          </Button>
          {status === "published" ? (
            <>
              <Button asChild variant="outline" size="sm">
                <a href={`/projects/${slug}`} target="_blank" rel="noreferrer">
                  <AdminIcon name="external" /> View live page
                </a>
              </Button>
              <Confirm
                title="Unpublish?"
                description={`"${title}" will be removed from your website straight away and kept as a draft.`}
                confirmLabel="Yes, unpublish"
                onConfirm={async () => setResult(await setProjectStatus([id], "draft"))}
              >
                <Button variant="outline" size="sm">
                  Unpublish
                </Button>
              </Confirm>
            </>
          ) : (
            <Confirm
              title="Publish this project?"
              description={`"${title}" will be visible to everyone on your website straight away. You can unpublish it at any time.`}
              confirmLabel="Yes, publish"
              tone="primary"
              onConfirm={async () => setResult(await setProjectStatus([id], "published"))}
            >
              <Button variant="primary" size="sm" disabled={!ready} title={ready ? undefined : "Complete the checklist first"}>
                Publish…
              </Button>
            </Confirm>
          )}
        </div>
      </div>

      {result ? (
        <div className="mx-auto max-w-[1440px] px-5 pb-3 md:px-12">
          <Notice tone={result.error ? "error" : "ok"}>{result.error ?? result.ok}</Notice>
        </div>
      ) : null}

      {showChecks ? (
        <div className="mx-auto grid max-w-[1440px] gap-6 px-5 pt-2 pb-5 md:px-12 lg:grid-cols-[2fr_1fr]">
          <div>
            <p className="mb-3 text-xs tracking-[0.14em] text-muted">READY TO PUBLISH? A QUICK CHECK BEFORE IT GOES LIVE.</p>
            <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
              {checks.map((c) => (
                <li key={c.title} className="flex gap-3 border border-line bg-panel px-3.5 py-3">
                  <span
                    className={cn(
                      "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[11px]",
                      c.ok ? "bg-[#1f5f3a] text-[#c9f5da]" : c.optional ? "border border-[#4a4a4a] text-muted" : "bg-accent text-white",
                    )}
                    aria-hidden
                  >
                    {c.ok ? "✓" : c.optional ? "–" : "!"}
                  </span>
                  <span>
                    <span className="block text-sm">
                      {c.title}
                      <span className="sr-only">{c.ok ? " — done" : c.optional ? " — optional" : " — missing"}</span>
                    </span>
                    <span className="block text-[13px] text-muted">{c.text}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <div className="border border-line bg-panel p-4 text-sm leading-relaxed text-muted">
            <p className="mb-2 text-xs tracking-[0.14em]">WHERE IT WILL APPEAR</p>
            Projects page{categoryName ? <> under <span className="text-ink">{categoryName}</span></> : null}
            {isFeatured ? ", and on the homepage's Featured Work." : ". Switch on \"featured\" to show it on the homepage too."} Drafts and archived projects never appear on the public website.
          </div>
        </div>
      ) : null}
    </div>
  );
}
