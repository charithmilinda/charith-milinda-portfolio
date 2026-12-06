"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteProjects, duplicateProject, setFeatured, setProjectStatus } from "@/actions/admin/projects";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Badge, Input, Notice, Select } from "@/components/ui/form";
import { shortDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export type ProjectRow = {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  is_featured: boolean;
  updated_at: string;
  published_at: string | null;
  category: { name: string } | null;
  cover_url: string | null;
  photo_count: number;
};

export function ProjectFilters({ q, status, category, categories }: { q: string; status: string; category: string; categories: { id: string; name: string }[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [search, setSearch] = useState(q);
  const [pending, startTransition] = useTransition();

  function go(next: { q?: string; status?: string; category?: string }) {
    const p = new URLSearchParams();
    const merged = { q: search, status, category, ...next };
    Object.entries(merged).forEach(([k, v]) => v && p.set(k, v));
    startTransition(() => router.replace(`${pathname}${p.size ? `?${p}` : ""}`));
  }

  return (
    <form
      role="search"
      className={cn("mb-5 grid gap-3 md:grid-cols-[1fr_200px_220px]", pending && "opacity-70")}
      onSubmit={(e) => {
        e.preventDefault();
        go({ q: search });
      }}
    >
      <div className="relative">
        <AdminIcon name="search" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" />
        <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by title, client or location — press Enter" aria-label="Search projects" className="pl-9" />
      </div>
      <Select aria-label="Filter by status" value={status} onChange={(e) => go({ status: e.target.value })}>
        <option value="">Drafts and published</option>
        <option value="published">Published</option>
        <option value="draft">Drafts</option>
        <option value="archived">Archived</option>
      </Select>
      <Select aria-label="Filter by category" value={category} onChange={(e) => go({ category: e.target.value })}>
        <option value="">All categories</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </Select>
    </form>
  );
}

export function ProjectsTable({ rows, filtered, showingArchived }: { rows: ProjectRow[]; filtered: boolean; showingArchived: boolean }) {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const visible = new Set(rows.map((r) => r.id));
  const chosen = [...selected].filter((id) => visible.has(id));
  const allChecked = rows.length > 0 && chosen.length === rows.length;

  const report = (r: { ok?: string; error?: string }) => setMessage(r.error ? { tone: "error", text: r.error } : r.ok ? { tone: "ok", text: r.ok } : null);
  const run = (fn: () => Promise<{ ok?: string; error?: string }>, clear = false) =>
    fn().then((r) => {
      report(r);
      if (!r.error && clear) setSelected(new Set());
    });

  function toggle(id: string) {
    const next = new Set(selected);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelected(next);
  }

  if (!rows.length) {
    return (
      <div className="flex flex-col gap-4">
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}
      <div className="border border-line bg-panel px-6 py-14 text-center text-muted">
        {filtered ? (
          "No projects match these filters."
        ) : (
          <>
            No projects yet.{" "}
            <Link href="/admin/projects/new" className="text-ink underline underline-offset-4">
              Add your first project
            </Link>
            .
          </>
        )}
      </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

      {chosen.length ? (
        <div className="flex flex-wrap items-center gap-3 border border-accent bg-[#1a0d0f] px-4 py-3 text-sm">
          <span className="mr-2">{chosen.length} selected</span>
          {showingArchived ? (
            <Button size="sm" disabled={pending} onClick={() => startTransition(() => run(() => setProjectStatus(chosen, "draft"), true))}>
              <AdminIcon name="restore" /> Restore as drafts
            </Button>
          ) : (
            <Confirm
              title="Archive projects?"
              description={`${chosen.length} project${chosen.length === 1 ? "" : "s"} will be hidden from the website and kept here. You can restore them any time.`}
              confirmLabel="Yes, archive"
              onConfirm={() => run(() => setProjectStatus(chosen, "archived"), true)}
            >
              <Button size="sm">
                <AdminIcon name="archive" /> Archive
              </Button>
            </Confirm>
          )}
          <Confirm
            title="Delete projects?"
            description={`${chosen.length} project${chosen.length === 1 ? "" : "s"} and all their photos will be deleted for good. This can't be undone.`}
            confirmLabel="Yes, delete for good"
            onConfirm={() => run(() => deleteProjects(chosen), true)}
          >
            <Button size="sm" variant="danger">
              <AdminIcon name="trash" /> Delete…
            </Button>
          </Confirm>
          <button type="button" className="ml-auto text-muted hover:text-ink" onClick={() => setSelected(new Set())}>
            Clear selection
          </button>
        </div>
      ) : null}

      <div className="overflow-x-auto border border-line bg-panel">
        <table className="w-full min-w-[820px] text-left text-sm">
          <thead>
            <tr className="border-b border-line text-xs tracking-[0.08em] text-muted uppercase">
              <th className="w-12 px-4 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all"
                  checked={allChecked}
                  onChange={() => setSelected(allChecked ? new Set() : new Set(rows.map((r) => r.id)))}
                  className="size-4 accent-[#e32636]"
                />
              </th>
              <th className="px-3 py-3 font-medium">Project</th>
              <th className="px-3 py-3 font-medium">Category</th>
              <th className="px-3 py-3 font-medium">Photos</th>
              <th className="px-3 py-3 font-medium">Status</th>
              <th className="px-3 py-3 font-medium">Featured</th>
              <th className="px-3 py-3 font-medium">Edited</th>
              <th className="px-4 py-3 text-right font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => (
              <tr key={p.id} className={cn("border-b border-[#1c1c1c] last:border-0", selected.has(p.id) && "bg-[#161616]")}>
                <td className="px-4 py-3">
                  <input type="checkbox" aria-label={`Select ${p.title}`} checked={selected.has(p.id)} onChange={() => toggle(p.id)} className="size-4 accent-[#e32636]" />
                </td>
                <td className="px-3 py-3">
                  <Link href={`/admin/projects/${p.id}`} className="flex items-center gap-3 hover:text-accent">
                    <span className="relative block h-11 w-16 shrink-0 overflow-hidden bg-[#1c1c1c]">
                      {p.cover_url ? <Image src={p.cover_url} alt="" fill sizes="64px" className="object-cover" /> : null}
                    </span>
                    <span className="max-w-[280px] truncate font-medium">{p.title}</span>
                  </Link>
                </td>
                <td className="px-3 py-3 whitespace-nowrap text-muted">{p.category?.name ?? "—"}</td>
                <td className="px-3 py-3 text-muted">{p.photo_count}</td>
                <td className="px-3 py-3">
                  <Badge tone={p.status}>{p.status}</Badge>
                </td>
                <td className="px-3 py-3">
                  <FeaturedToggle id={p.id} featured={p.is_featured} title={p.title} onResult={report} />
                </td>
                <td className="px-3 py-3 whitespace-nowrap text-muted">{shortDate(p.updated_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex justify-end gap-1">
                    <IconLink href={`/admin/projects/${p.id}`} label={`Edit ${p.title}`} icon="edit" />
                    <IconLink href={p.status === "published" ? `/projects/${p.slug}` : `/admin/preview/${p.id}`} label={p.status === "published" ? "View live page" : "Preview"} icon="eye" external={p.status === "published"} />
                    <Confirm
                      title="Duplicate project?"
                      description="A copy of the text and settings is made as a new draft. Photos are not copied."
                      confirmLabel="Duplicate"
                      tone="primary"
                      onConfirm={() => run(() => duplicateProject(p.id))}
                    >
                      <IconButton label={`Duplicate ${p.title}`} icon="copy" />
                    </Confirm>
                    {p.status === "archived" ? (
                      <IconButton label={`Restore ${p.title}`} icon="restore" onClick={() => startTransition(() => run(() => setProjectStatus([p.id], "draft")))} />
                    ) : (
                      <Confirm
                        title="Archive project?"
                        description={`"${p.title}" will be hidden from the website and kept here. You can restore it any time.`}
                        confirmLabel="Yes, archive"
                        onConfirm={() => run(() => setProjectStatus([p.id], "archived"))}
                      >
                        <IconButton label={`Archive ${p.title}`} icon="archive" />
                      </Confirm>
                    )}
                    <Confirm
                      title="Delete project?"
                      description={`"${p.title}" and all ${p.photo_count} of its photos will be deleted for good. This can't be undone.`}
                      confirmLabel="Yes, delete for good"
                      onConfirm={() => run(() => deleteProjects([p.id]))}
                    >
                      <IconButton label={`Delete ${p.title}`} icon="trash" danger />
                    </Confirm>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!showingArchived ? <p className="text-[13px] text-faint">Archived projects are hidden from this list. Choose &quot;Archived&quot; in the filter to see and restore them.</p> : null}
    </div>
  );
}

function FeaturedToggle({ id, featured, title, onResult }: { id: string; featured: boolean; title: string; onResult: (r: { ok?: string; error?: string }) => void }) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-pressed={featured}
      aria-label={featured ? `Remove ${title} from featured` : `Feature ${title} on the homepage`}
      title={featured ? "Featured on the homepage" : "Not featured"}
      onClick={() => startTransition(async () => onResult(await setFeatured(id, !featured)))}
      className={cn("flex size-9 items-center justify-center", featured ? "text-accent" : "text-[#4a4a4a] hover:text-muted", pending && "opacity-50")}
    >
      <AdminIcon name="star" className="size-5" fill={featured ? "currentColor" : "none"} />
    </button>
  );
}

function IconLink({ href, label, icon, external }: { href: string; label: string; icon: "edit" | "eye"; external?: boolean }) {
  return (
    <Link href={href} aria-label={label} title={label} target={external ? "_blank" : undefined} className="flex size-9 items-center justify-center text-muted hover:bg-[#1c1c1c] hover:text-ink">
      <AdminIcon name={icon} />
    </Link>
  );
}

function IconButton({ label, icon, danger, ...props }: { label: string; icon: "copy" | "archive" | "restore" | "trash"; danger?: boolean } & React.ComponentProps<"button">) {
  return (
    <button type="button" aria-label={label} title={label} className={cn("flex size-9 items-center justify-center text-muted hover:bg-[#1c1c1c]", danger ? "hover:text-accent" : "hover:text-ink")} {...props}>
      <AdminIcon name={icon} />
    </button>
  );
}
