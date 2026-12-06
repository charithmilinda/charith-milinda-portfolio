import Link from "next/link";
import { Photo } from "@/components/site/Photo";
import { ArrowUpRight } from "@/components/site/Icons";
import type { ProjectSummary } from "@/lib/types";
import { cn, yearOf } from "@/lib/utils";

export function ProjectCard({
  project,
  number,
  imageClassName = "h-[300px] md:h-[340px]",
  sizes = "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw",
  className,
}: {
  project: ProjectSummary;
  number?: string;
  imageClassName?: string;
  sizes?: string;
  className?: string;
}) {
  const meta = [project.location, yearOf(project.completion_date)].filter(Boolean).join(" · ");
  return (
    <Link href={`/projects/${project.slug}`} className={cn("group flex flex-col gap-3.5 text-ink hover:text-ink", className)}>
      <Photo
        src={project.cover?.url}
        alt={project.cover?.alt_text || project.title}
        sizes={sizes}
        className={imageClassName}
        imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
      />
      <div className="flex items-baseline gap-5 border-t border-line pt-3.5">
        {number && <span className="font-display text-[22px] text-muted">{number}</span>}
        <div className="min-w-0 flex-1">
          {project.category && <div className="text-[11px] uppercase tracking-[0.12em] text-muted">{project.category.name}</div>}
          <h3 className="mb-1 mt-1.5 text-xl font-semibold transition-colors group-hover:text-accent">{project.title}</h3>
          {meta && <div className="text-[13px] text-faint">{meta}</div>}
        </div>
        <ArrowUpRight className="shrink-0 text-accent transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
      </div>
    </Link>
  );
}
