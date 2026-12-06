"use client";

import { useMemo, useState } from "react";
import { ProjectCard } from "./ProjectCard";
import type { Category, ProjectSummary } from "@/lib/types";
import { cn, pad2 } from "@/lib/utils";

const PAGE_SIZE = 12;
// Every 1st and 7th card in each group of 7 spans two columns, giving the editorial rhythm.
const isWide = (i: number) => i % 7 === 0 || i % 7 === 6;

export function ProjectGrid({ projects, categories }: { projects: ProjectSummary[]; categories: Category[] }) {
  const [active, setActive] = useState<string>("all");
  const [shown, setShown] = useState(PAGE_SIZE);

  // Only offer categories that actually have published projects.
  const usedCategories = useMemo(
    () => categories.filter((c) => projects.some((p) => p.category?.id === c.id)),
    [categories, projects],
  );
  const filtered = active === "all" ? projects : projects.filter((p) => p.category?.slug === active);
  const visible = filtered.slice(0, shown);

  return (
    <>
      {usedCategories.length > 1 && (
        <div role="toolbar" aria-label="Filter by category" className="flex flex-wrap gap-2 pb-12 pt-7">
          {[{ slug: "all", name: "All", id: "all" }, ...usedCategories].map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={active === c.slug}
              onClick={() => {
                setActive(c.slug);
                setShown(PAGE_SIZE);
              }}
              className={cn(
                "min-h-11 border px-4 text-xs uppercase tracking-[0.08em] transition-colors",
                active === c.slug ? "border-accent text-ink" : "border-line text-muted hover:border-ink hover:text-ink",
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
      )}

      <div aria-live="polite" className={cn("grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3", usedCategories.length <= 1 && "pt-12")}>
        {visible.map((p, i) => (
          <ProjectCard
            key={p.id}
            project={p}
            number={pad2(i + 1)}
            className={isWide(i) ? "lg:col-span-2" : undefined}
            imageClassName="h-[300px] md:h-[440px]"
            sizes={isWide(i) ? "(min-width: 1024px) 66vw, (min-width: 768px) 50vw, 100vw" : undefined}
          />
        ))}
      </div>

      {filtered.length > shown && (
        <div className="flex justify-center py-16">
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE_SIZE)}
            className="inline-flex h-[52px] items-center gap-4 border border-[#3a3a3a] px-7 text-xs font-semibold uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink"
          >
            Load more projects
          </button>
        </div>
      )}
    </>
  );
}
