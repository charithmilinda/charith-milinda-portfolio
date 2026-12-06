import { Slot } from "radix-ui";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

// shadcn/ui-style button, styled with the portfolio's colours.
export const buttonVariants = cva(
  "inline-flex min-h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap px-4 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-accent text-white hover:bg-[#c81f2e]",
        outline: "border border-line bg-panel text-ink hover:border-[#3a3a3a] hover:bg-[#161616]",
        ghost: "text-muted hover:bg-[#161616] hover:text-ink",
        danger: "border border-[#5a1a20] bg-[#2a0d10] text-[#ff8a94] hover:bg-[#3a1015]",
        link: "min-h-0 px-0 text-ink underline-offset-4 hover:underline",
      },
      size: {
        sm: "min-h-8 px-3 text-xs",
        md: "",
        lg: "min-h-12 px-6 text-[15px] tracking-wide",
        icon: "size-10 px-0",
      },
    },
    defaultVariants: { variant: "outline", size: "md" },
  },
);

export function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
