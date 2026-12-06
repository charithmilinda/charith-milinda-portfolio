"use client";

import { reorderProjects } from "@/actions/admin/projects";
import { SortableList } from "@/components/admin/SortableList";
import { Badge } from "@/components/ui/form";

type Row = { id: string; title: string; status: string; category: { name: string } | null };

export function ProjectOrderLists({ kind, items }: { kind: "featured" | "all"; items: Row[] }) {
  return (
    <SortableList
      items={items}
      emptyText={kind === "featured" ? "No featured projects yet." : "No projects yet."}
      onSave={(ids) => reorderProjects(ids, kind === "featured")}
      render={(p, i) => (
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-medium">{p.title}</p>
            <p className="text-[13px] text-muted">{p.category?.name ?? "No category"}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            {kind === "featured" && i < 3 && p.status === "published" ? <Badge tone="new">On homepage</Badge> : null}
            <Badge tone={p.status as "draft"}>{p.status}</Badge>
          </div>
        </div>
      )}
    />
  );
}
