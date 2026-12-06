import { ArrowLink } from "@/components/site/ArrowLink";
import { Container, Eyebrow } from "@/components/site/Section";
import { Photo } from "@/components/site/Photo";
import type { SiteSettings } from "@/lib/types";

export function Hero({ hero, name, hasWork }: { hero: SiteSettings["hero"]; name: string; hasWork: boolean }) {
  return (
    <section aria-label="Introduction" className="overflow-hidden border-b border-line">
      <Container className="grid items-center gap-8 pb-14 pt-8 md:grid-cols-[1.1fr_1fr] md:pb-20 md:pt-12">
        {/* Picture first on phones, on the right on larger screens */}
        <div className="relative order-first h-[400px] md:order-last md:h-[640px]">
          <div aria-hidden className="absolute right-[-30px] top-0 aspect-square w-[290px] rounded-full bg-accent md:right-[60px] md:w-[480px] md:max-w-[90%]" />
          <Photo
            src={hero.image_url}
            alt={`Portrait of ${name}`}
            sizes="(min-width: 768px) 380px, 220px"
            priority
            cutout
            className="absolute bottom-0 left-5 h-[350px] w-[230px] md:left-[8%] md:h-[580px] md:w-[380px] md:max-w-[70%]"
            imgClassName="grayscale"
          />
          <div aria-hidden className="absolute right-0 top-10 hidden h-[220px] w-px bg-[#3a3a3a] md:block">
            <span className="absolute left-[-3px] top-[120px] h-px w-[7px] bg-ink" />
          </div>
          {hero.side_words.length > 0 && (
            <ul className="absolute bottom-3 right-0 text-right text-[10px] uppercase leading-[1.9] tracking-[0.14em] text-ink md:bottom-[120px] md:text-xs">
              {hero.side_words.map((w) => (
                <li key={w}>{w}</li>
              ))}
            </ul>
          )}
        </div>

        <div className="relative z-10 min-w-0 animate-fade-up">
          <Eyebrow>{hero.label}</Eyebrow>
          <h1 className="my-5 font-display text-[clamp(56px,9vw,132px)] uppercase leading-[0.92] md:my-7">
            {hero.headline.map((line, i) => (
              <span key={i} className="block">
                {line}
              </span>
            ))}
          </h1>
          <p className="mb-9 max-w-[440px] text-[15px] leading-relaxed text-muted md:mb-10 md:text-[17px]">{hero.description}</p>
          <ArrowLink href={hasWork ? "#work" : "/projects"}>{hero.button_label}</ArrowLink>
        </div>
      </Container>
    </section>
  );
}
