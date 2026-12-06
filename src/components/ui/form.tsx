import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

// shadcn/ui-style form fields, styled with the portfolio's colours.

const fieldBase =
  "w-full border border-line bg-bg px-3 text-[15px] text-ink placeholder:text-[#5f5f5f] transition-colors hover:border-[#3a3a3a] focus:border-accent focus:outline-none disabled:opacity-60 aria-invalid:border-accent";

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(fieldBase, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(fieldBase, "min-h-28 py-2.5 leading-relaxed", className)} {...props} />;
}

export function Select({ className, ...props }: ComponentProps<"select">) {
  return <select className={cn(fieldBase, "h-11 appearance-none bg-[length:12px] bg-[right_12px_center] bg-no-repeat pr-9", "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 12 8' fill='none' stroke='%23a0a0a0' stroke-width='1.5'%3E%3Cpath d='M1 1.5l5 5 5-5'/%3E%3C/svg%3E\")]", className)} {...props} />;
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return <label className={cn("text-[13px] font-medium text-ink-soft", className)} {...props} />;
}

/** A label + field + optional help text + optional error, stacked. */
export function Field({
  label,
  htmlFor,
  hint,
  error,
  required,
  children,
  className,
  aside,
}: {
  label: string;
  htmlFor?: string;
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
  aside?: ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={htmlFor}>
          {label}
          {required ? <span className="text-accent"> *</span> : null}
        </Label>
        {aside}
      </div>
      {children}
      {error ? (
        <p className="text-[13px] text-[#ff8a94]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[13px] text-faint">{hint}</p>
      ) : null}
    </div>
  );
}

export function Card({ className, ...props }: ComponentProps<"section">) {
  return <section className={cn("border border-line bg-panel p-5 md:p-6", className)} {...props} />;
}

export function CardTitle({ className, ...props }: ComponentProps<"h2">) {
  return <h2 className={cn("text-xs font-medium tracking-[0.14em] text-muted uppercase", className)} {...props} />;
}

const badgeTones = {
  draft: "border-[#4a4a4a] text-ink-soft",
  published: "border-[#1f5f3a] bg-[#0d2418] text-[#6fdc9d]",
  archived: "border-[#333] text-faint",
  new: "border-accent bg-[#2a0d10] text-[#ff8a94]",
  read: "border-[#4a4a4a] text-ink-soft",
  replied: "border-[#1f5f3a] bg-[#0d2418] text-[#6fdc9d]",
  neutral: "border-[#333] text-muted",
} as const;

export function Badge({ tone = "neutral", className, ...props }: ComponentProps<"span"> & { tone?: keyof typeof badgeTones }) {
  return (
    <span
      className={cn("inline-flex items-center border px-2 py-0.5 text-[11px] tracking-[0.06em] whitespace-nowrap uppercase", badgeTones[tone], className)}
      {...props}
    />
  );
}

/** Green / red message shown after saving. */
export function Notice({ tone, children, className }: { tone: "ok" | "error"; children: ReactNode; className?: string }) {
  return (
    <p
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "border px-4 py-3 text-sm",
        tone === "ok" ? "border-[#1f5f3a] bg-[#0d2418] text-[#6fdc9d]" : "border-[#5a1a20] bg-[#2a0d10] text-[#ff8a94]",
        className,
      )}
    >
      {children}
    </p>
  );
}
