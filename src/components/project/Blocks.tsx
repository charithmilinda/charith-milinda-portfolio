import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { LightboxButton } from "./Lightbox";
import { Container, Eyebrow } from "@/components/site/Section";
import { Photo } from "@/components/site/Photo";
import { ArrowLeft, ArrowRight } from "@/components/site/Icons";
import { RichText } from "@/components/site/RichText";
import { ProjectCard } from "@/components/projects/ProjectCard";
import type { LightboxImage } from "@/lib/templates";
import type { Project, ProjectSummary } from "@/lib/types";
import { cn, formatMonthYear } from "@/lib/utils";

/* Reusable building blocks shared by all five project templates. */

export function BackLink() {
  return (
    <Container>
      <Link href="/projects" className="inline-flex items-center gap-2.5 py-6 text-xs uppercase tracking-[0.12em] text-muted hover:text-ink md:py-8">
        <ArrowLeft width={16} height={16} /> All projects
      </Link>
    </Container>
  );
}

export function ProjectTitle({ project, kicker }: { project: Project; kicker?: string }) {
  return (
    <Container>
      <header className="flex flex-wrap items-end justify-between gap-8 pb-10 md:pb-24">
        <div className="min-w-0 flex-1 basis-[560px]">
          <Eyebrow>{[project.category?.name, kicker].filter(Boolean).join(" · ") || "Project"}</Eyebrow>
          <h1 className="mt-4 font-display text-[clamp(48px,7vw,108px)] uppercase leading-[0.94]">{project.title}</h1>
        </div>
        {project.short_description && <p className="max-w-[380px] text-base leading-relaxed text-muted">{project.short_description}</p>}
      </header>
    </Container>
  );
}

export function Cover({ project, tall = true, circle = true }: { project: Project; tall?: boolean; circle?: boolean }) {
  const img = project.cover;
  return (
    <Container className="relative">
      {circle && <div aria-hidden className="absolute -top-14 right-5 hidden size-[220px] rounded-full bg-accent md:right-12 md:block" />}
      {img ? (
        <LightboxButton index={0} label="Open cover photo full screen" className="relative">
          <Photo src={img.url} alt={img.alt_text || project.title} sizes="(min-width: 1440px) 1344px, 100vw" priority className={tall ? "h-[320px] md:h-[640px]" : "h-[280px] md:h-[520px]"} imgClassName="transition-transform duration-700 group-hover:scale-[1.02]" />
        </LightboxButton>
      ) : (
        <Photo src={null} alt="" sizes="100vw" className={cn("relative", tall ? "h-[240px] md:h-[420px]" : "h-[200px] md:h-[360px]")} />
      )}
    </Container>
  );
}

export function Facts({ project }: { project: Project }) {
  const stage = { completed: "Completed", ongoing: "Ongoing", concept: "Concept" } as const;
  const facts = [
    project.category && { k: "Category", v: project.category.name },
    project.client_name && { k: "Client", v: project.client_name },
    project.location && { k: "Location", v: project.location },
    project.completion_date && { k: "Completed", v: formatMonthYear(project.completion_date) },
    project.project_stage && { k: "Status", v: stage[project.project_stage] },
  ].filter(Boolean) as { k: string; v: string }[];
  if (facts.length === 0) return null;
  return (
    <Container>
      <dl className="grid grid-cols-2 border-b border-line md:grid-cols-[repeat(auto-fit,minmax(180px,1fr))]">
        {facts.map((f) => (
          <div key={f.k} className="border-line py-6 pr-6 md:border-r md:py-7 [&:not(:first-child)]:md:pl-6">
            <dt className="text-[11px] uppercase tracking-[0.14em] text-muted">{f.k}</dt>
            <dd className="mt-2.5 text-base">{f.v}</dd>
          </div>
        ))}
      </dl>
    </Container>
  );
}

/** A section with the vertical label on the left, used inside project pages. */
export function Part({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
  return (
    <section aria-label={label} className={cn("border-b border-line", className)}>
      <Container className="flex flex-col gap-6 py-12 md:flex-row md:gap-10 md:py-[72px]">
        <h2 className="flex items-center gap-3 font-display text-[22px] uppercase leading-none md:self-start md:vertical-label md:text-[28px]">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-accent md:size-[9px]" />
          {label}
        </h2>
        <div className="min-w-0 flex-1">{children}</div>
      </Container>
    </section>
  );
}

export function Responsibilities({ project, title = "My role & responsibilities" }: { project: Project; title?: string }) {
  if (project.responsibilities.length === 0 && project.tools_used.length === 0) return null;
  return (
    <div className="border border-line bg-panel p-7 md:p-8">
      {project.responsibilities.length > 0 && (
        <>
          <h3 className="mb-5 text-[13px] font-semibold uppercase tracking-[0.14em]">{title}</h3>
          <ul className="flex flex-col gap-3.5 text-[15px] text-ink-soft">
            {project.responsibilities.map((r, i) => (
              <li key={i} className="flex gap-3">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-accent" />
                {r}
              </li>
            ))}
          </ul>
        </>
      )}
      {project.tools_used.length > 0 && <Chips title="Tools & materials" items={project.tools_used} className={project.responsibilities.length ? "mt-7" : ""} />}
    </div>
  );
}

export function Chips({ title, items, className }: { title: string; items: string[]; className?: string }) {
  return (
    <div className={className}>
      <h3 className="mb-3.5 text-[13px] font-semibold uppercase tracking-[0.14em]">{title}</h3>
      <ul className="flex flex-wrap gap-2">
        {items.map((t) => (
          <li key={t} className="border border-[#333] px-2.5 py-1.5 text-xs text-muted">
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Overview text on the left, responsibilities box on the right. */
export function Overview({ project, heading, aside }: { project: Project; heading?: ReactNode; aside?: ReactNode }) {
  const side = aside ?? <Responsibilities project={project} />;
  if (!project.description && !side) return null;
  return (
    <Part label="Overview">
      <div className="flex flex-wrap gap-14">
        <div className="min-w-0 flex-1 basis-[420px]">
          {heading && <h3 className="mb-6 font-display text-[40px] uppercase leading-[1.05]">{heading}</h3>}
          <RichText text={project.description} />
        </div>
        {side && <div className="min-w-0 flex-1 basis-[320px]">{side}</div>}
      </div>
    </Part>
  );
}

function GalleryImage({ img, title, sizes, className, fixedHeight }: { img: LightboxImage; title: string; sizes: string; className?: string; fixedHeight?: string }) {
  const alt = img.alt_text || img.caption || title;
  return (
    <figure className={className}>
      <LightboxButton index={img.index} label={`Open photo ${img.index + 1} full screen`}>
        {img.width && img.height && !fixedHeight ? (
          <Image src={img.url} alt={alt} width={img.width} height={img.height} sizes={sizes} className="h-auto w-full transition-transform duration-500 group-hover:scale-[1.03]" />
        ) : (
          <Photo src={img.url} alt={alt} sizes={sizes} className={fixedHeight ?? "aspect-[4/3]"} imgClassName="transition-transform duration-500 group-hover:scale-[1.03]" />
        )}
      </LightboxButton>
      {img.caption && <figcaption className="pt-2 text-xs text-faint">{img.caption}</figcaption>}
    </figure>
  );
}

/** Large featured photo(s), then a masonry grid of the rest. Click any photo to view full screen. */
export function Gallery({ images, title, featured = 1, label }: { images: LightboxImage[]; title: string; featured?: number; label?: string }) {
  if (images.length === 0) return null;
  const lead = images.length >= 4 ? images.slice(0, featured) : [];
  const rest = images.slice(lead.length);
  return (
    <div>
      {label && (
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-3">
          <h3 className="font-display text-[34px] uppercase md:text-[40px]">{label}</h3>
          <span className="text-[13px] text-muted">Click any photo to view full screen</span>
        </div>
      )}
      {lead.length > 0 && (
        <div className="mb-4 grid gap-4">
          {lead.map((img) => (
            <GalleryImage key={img.id} img={img} title={title} sizes="(min-width: 1440px) 1200px, 100vw" fixedHeight="h-[260px] md:h-[560px]" />
          ))}
        </div>
      )}
      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3 [&>*]:mb-4 [&>*]:break-inside-avoid">
        {rest.map((img) => (
          <GalleryImage key={img.id} img={img} title={title} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
        ))}
      </div>
    </div>
  );
}

/** Before and after photos side by side (Interior Fit-out template). */
export function BeforeAfter({ before, after, title }: { before: LightboxImage[]; after: LightboxImage[]; title: string }) {
  const pairs = Math.max(before.length, after.length);
  if (pairs === 0) return null;
  return (
    <div className="flex flex-col gap-8">
      {Array.from({ length: pairs }, (_, i) => (
        <div key={i} className="grid gap-4 md:grid-cols-2">
          {[
            { img: before.at(i), tag: "Before" },
            { img: after.at(i), tag: "After" },
          ].map(({ img, tag }) => (
            <div key={tag} className="relative">
              <span className={cn("absolute left-3 top-3 z-10 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em]", tag === "After" ? "bg-accent text-white" : "bg-bg/85 text-ink")}>{tag}</span>
              {img ? <GalleryImage img={img} title={title} sizes="(min-width: 768px) 50vw, 100vw" fixedHeight="h-[240px] md:h-[380px]" /> : <Photo src={null} alt="" sizes="50vw" className="h-[240px] md:h-[380px]" />}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}

/** Label / value table for technical information. */
export function Specs({ items }: { items: { label: string; value: string }[] }) {
  if (items.length === 0) return null;
  return (
    <dl className="grid border-t border-line sm:grid-cols-2">
      {items.map((s, i) => (
        <div key={i} className="flex justify-between gap-6 border-b border-line py-4 sm:odd:pr-8 sm:even:pl-8">
          <dt className="text-xs uppercase tracking-[0.12em] text-muted">{s.label}</dt>
          <dd className="text-right text-[15px]">{s.value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PrevNext({ previous, next }: { previous: ProjectSummary | null; next: ProjectSummary | null }) {
  if (!previous && !next) return null;
  return (
    <Container>
      <nav aria-label="More projects" className="grid border-b border-line sm:grid-cols-2">
        {previous && (
          <Link href={`/projects/${previous.slug}`} className="group flex flex-col gap-2.5 py-10 text-ink hover:text-ink">
            <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted"><ArrowLeft width={14} height={14} /> Previous project</span>
            <span className="font-display text-[30px] uppercase leading-tight transition-colors group-hover:text-accent">{previous.title}</span>
          </Link>
        )}
        {next && (
          <Link href={`/projects/${next.slug}`} className="group flex flex-col gap-2.5 py-10 text-ink hover:text-ink sm:col-start-2 sm:items-end sm:text-right">
            <span className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-muted">Next project <ArrowRight width={14} height={14} /></span>
            <span className="font-display text-[30px] uppercase leading-tight transition-colors group-hover:text-accent">{next.title}</span>
          </Link>
        )}
      </nav>
    </Container>
  );
}

export function Related({ projects }: { projects: ProjectSummary[] }) {
  if (projects.length === 0) return null;
  return (
    <Container>
      <section aria-label="Related projects" className="pb-20 pt-16">
        <h2 className="mb-8 font-display text-[40px] uppercase">Related projects</h2>
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} imageClassName="aspect-video w-full" />
          ))}
        </div>
      </section>
    </Container>
  );
}
