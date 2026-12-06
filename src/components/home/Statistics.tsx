import { Container } from "@/components/site/Section";
import type { Statistic } from "@/lib/types";

/** Hidden completely until at least one real figure is entered in the admin panel. */
export function Statistics({ stats }: { stats: Statistic[] }) {
  if (stats.length === 0) return null;
  return (
    <section aria-label="In numbers" className="border-b border-line">
      <Container className="flex flex-wrap items-center gap-8 py-10 md:py-12 md:pl-[128px]">
        <dl className="grid min-w-0 flex-1 basis-[600px] grid-cols-2 gap-y-8 lg:grid-cols-4">
          {stats.map((s) => {
            const m = /^(.*?)(\+|%)?$/.exec(s.value ?? "");
            return (
              <div key={s.id} className="border-l border-line px-4 md:px-7">
                <dd className="font-display text-[44px] leading-none md:text-[60px]">
                  {m?.[1]}
                  {m?.[2] && <span className="text-accent">{m[2]}</span>}
                </dd>
                <dt className="mt-3.5 max-w-[160px] text-[11px] uppercase leading-relaxed tracking-[0.12em] md:text-xs">{s.label}</dt>
              </div>
            );
          })}
        </dl>
        <svg viewBox="0 0 140 140" width="140" height="140" aria-hidden className="mx-auto hidden shrink-0 animate-spin-slow md:mr-10 md:block">
          <defs>
            <path id="stats-circle" d="M70 70m-52 0a52 52 0 1 1 104 0a52 52 0 1 1-104 0" />
          </defs>
          <text fill="#f5f5f5" fontSize="11" letterSpacing="3.2">
            <textPath href="#stats-circle">ENGINEERING · BUSINESS · DIGITAL ·</textPath>
          </text>
          <path d="M70 56v28M56 70h28M60 60l20 20M80 60 60 80" stroke="#e32636" strokeWidth="2.4" />
        </svg>
      </Container>
    </section>
  );
}
