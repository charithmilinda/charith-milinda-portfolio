import Link from "next/link";
import { LabeledSection } from "@/components/site/Section";
import { Photo } from "@/components/site/Photo";
import { Asterisk } from "@/components/site/Icons";
import type { ProjectSummary } from "@/lib/types";
import { pad2 } from "@/lib/utils";

export function FeaturedWork({ projects }: { projects: ProjectSummary[] }) {
  if (projects.length === 0) return null;
  return (
    <LabeledSection id="work" label="Featured Work">
      <div className="flex flex-col gap-8 md:flex-row md:flex-wrap md:items-end md:gap-7">
        {/* On phones the cards scroll sideways */}
        <div className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:flex-1 md:gap-7 md:overflow-visible md:px-0">
          {projects.map((p, i) => (
            <Link key={p.id} href={`/projects/${p.slug}`} className="group flex w-[78%] shrink-0 snap-start flex-col gap-4 text-ink hover:text-ink md:w-auto md:min-w-0 md:flex-1">
              <div className="flex items-baseline gap-4">
                <span className="font-display text-[22px] text-muted">{pad2(i + 1)}</span>
                <div className="text-xs uppercase leading-relaxed tracking-[0.1em]">
                  <div className="font-semibold transition-colors group-hover:text-accent">{p.title}</div>
                  {p.category && <div className="text-muted">{p.category.name}</div>}
                </div>
              </div>
              <Photo
                src={p.cover?.url}
                alt={p.cover?.alt_text || p.title}
                sizes="(min-width: 768px) 30vw, 78vw"
                className="aspect-video w-full"
                imgClassName="transition-transform duration-700 group-hover:scale-[1.03]"
              />
              {p.short_description && <p className="line-clamp-2 text-sm leading-relaxed text-muted">{p.short_description}</p>}
            </Link>
          ))}
        </div>
        <Link href="/projects" className="group flex shrink-0 items-center gap-4 text-xs font-semibold uppercase leading-relaxed tracking-[0.12em] text-ink hover:text-ink md:w-[150px] md:flex-col md:items-start md:pb-14">
          <span className="flex size-[60px] items-center justify-center rounded-full bg-accent text-white transition-transform duration-500 group-hover:rotate-90">
            <Asterisk />
          </span>
          <span>
            More
            <br className="hidden md:block" /> projects
          </span>
        </Link>
      </div>
    </LabeledSection>
  );
}
