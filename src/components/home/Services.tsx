import { LabeledSection } from "@/components/site/Section";
import { ServiceIcon } from "@/components/site/Icons";
import type { Service } from "@/lib/types";
import { pad2 } from "@/lib/utils";

export function Services({ services }: { services: Service[] }) {
  if (services.length === 0) return null;
  return (
    <LabeledSection id="experience" label="What I Do">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        {services.map((s, i) => (
          <div key={s.id} className="flex flex-col gap-4 border-t border-line py-6 sm:border-l sm:border-t-0 sm:px-7 sm:py-2">
            <ServiceIcon name={s.icon} className="text-accent" />
            <h3 className="mt-1 text-base font-semibold uppercase tracking-[0.08em]">{s.title}</h3>
            {s.description && <p className="max-w-[280px] text-sm leading-relaxed text-muted">{s.description}</p>}
            <span className="text-[13px] text-muted">{pad2(i + 1)}</span>
          </div>
        ))}
      </div>
    </LabeledSection>
  );
}
