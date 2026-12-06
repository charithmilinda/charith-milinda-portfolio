import { ArrowLink } from "@/components/site/ArrowLink";
import { LabeledSection } from "@/components/site/Section";
import { Photo } from "@/components/site/Photo";
import type { SiteSettings } from "@/lib/types";

export function Philosophy({ about, name, showLink = true }: { about: SiteSettings["about"]; name: string; showLink?: boolean }) {
  const lines = about.headline;
  return (
    <LabeledSection id="philosophy" label={about.label}>
      <div className="grid items-center gap-10 lg:grid-cols-[1.45fr_1fr_1fr] lg:gap-12">
        <p className="min-w-0 font-display text-[clamp(34px,3.3vw,52px)] uppercase leading-[1.04]" role="heading" aria-level={3}>
          {lines.map((line, i) => (
            <span key={i} className={i === lines.length - 1 ? "block text-accent lg:whitespace-nowrap" : "block lg:whitespace-nowrap"}>
              {line}
            </span>
          ))}
        </p>
        <div className="flex min-w-0 flex-col gap-6">
          <p className="text-[15px] leading-[1.75] text-ink-soft">{about.description}</p>
          {showLink && <ArrowLink href="/about" size="sm">About me</ArrowLink>}
        </div>
        <div className="relative min-w-0 pl-4">
          <div aria-hidden className="absolute left-0 top-8 h-[120px] w-4 bg-accent" />
          <Photo src={about.image_url} alt={`${name}, profile photograph`} sizes="(min-width: 768px) 30vw, 90vw" className="h-[300px]" imgClassName="grayscale" />
        </div>
      </div>
    </LabeledSection>
  );
}
