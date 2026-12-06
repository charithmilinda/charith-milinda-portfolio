import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "./Icons";
import { cn } from "@/lib/utils";

/** Underlined label with a red circular arrow, e.g. "VIEW MY WORK →". */
export function ArrowLink({
  href,
  children,
  size = "lg",
  className,
}: {
  href: string;
  children: ReactNode;
  size?: "lg" | "md" | "sm";
  className?: string;
}) {
  const circle = { lg: "size-[52px]", md: "size-11", sm: "size-10" }[size];
  return (
    <Link href={href} className={cn("group inline-flex items-center gap-5 text-[13px] font-semibold uppercase tracking-[0.14em] text-ink hover:text-ink", className)}>
      <span className="min-w-[120px] border-b border-ink pb-1.5">{children}</span>
      <span className={cn("flex items-center justify-center rounded-full bg-accent text-white transition-transform duration-300 group-hover:translate-x-1.5", circle)}>
        <ArrowRight width={18} height={18} />
      </span>
    </Link>
  );
}
