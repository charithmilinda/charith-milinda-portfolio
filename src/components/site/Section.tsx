import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Page-width container used by every section. */
export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("mx-auto w-full max-w-[1440px] px-5 md:px-12", className)}>{children}</div>;
}

/** Small red dot + uppercase label ("PERSONAL PORTFOLIO"). */
export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5 text-xs font-medium uppercase tracking-[0.14em] text-muted", className)}>
      <span aria-hidden className="size-2 rounded-full bg-accent" />
      {children}
    </div>
  );
}

/**
 * A section with the vertical label on the left (desktop) or on top (mobile),
 * as in the approved design.
 */
export function LabeledSection({
  id,
  label,
  children,
  className,
  ariaLabel,
}: {
  id?: string;
  label: string;
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  return (
    <section id={id} aria-label={ariaLabel ?? label} className={cn("border-b border-line", className)}>
      <Container className="flex flex-col gap-6 py-12 md:flex-row md:gap-10 md:py-16">
        <h2 className="flex items-center gap-3 font-display text-[22px] uppercase leading-none md:self-center md:vertical-label md:text-[30px]">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-accent md:size-[9px]" />
          {label}
        </h2>
        <div className="min-w-0 flex-1">{children}</div>
      </Container>
    </section>
  );
}
