import Link from "next/link";
import { cn } from "@/lib/utils";

/** Your name in the display font. Used wherever a logo would go. */
export function Wordmark({ name, className }: { name: string; className?: string }) {
  return (
    <Link href="/" aria-label={`${name} — home`} className={cn("font-display text-[22px] uppercase leading-none tracking-[0.04em] text-ink hover:text-ink md:text-[26px]", className)}>
      {name}
    </Link>
  );
}
