"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Close, Menu } from "./Icons";

export const NAV_LINKS = [
  { href: "/#work", label: "Work" },
  { href: "/about", label: "About" },
  { href: "/#experience", label: "Experience" },
  { href: "/projects", label: "Projects" },
  { href: "/contact", label: "Contact" },
];

export function Header({ name, email, phone }: { name: string; email: string | null; phone: string | null }) {
  const [open, setOpen] = useState(false);

  // Close the mobile menu with the Escape key, and stop the page scrolling behind it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-white/5 bg-bg/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-4 px-5 py-4 md:px-12 md:py-6">
        <Link href="/" className="font-display text-[22px] uppercase leading-none tracking-[0.04em] text-ink hover:text-ink md:text-[26px]">
          {name}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-9 md:flex">
          {NAV_LINKS.map((l) => (
            <Link key={l.href} href={l.href} className="text-xs font-medium uppercase tracking-[0.12em] text-ink transition-colors hover:text-accent">
              {l.label}
            </Link>
          ))}
          <span aria-hidden className="size-2 rounded-full bg-accent" />
        </nav>

        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          aria-expanded={open}
          aria-controls="mobile-menu"
          className="flex size-11 items-center justify-center border border-[#333] text-ink md:hidden"
        >
          <Menu />
        </button>
      </div>

      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu" className="fixed inset-0 z-50 flex flex-col gap-10 bg-bg px-5 py-4 md:hidden">
          <div className="flex items-center justify-between">
            <span className="font-display text-[22px] uppercase leading-none tracking-[0.04em]">{name}</span>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="flex size-11 items-center justify-center rounded-full bg-accent text-white">
              <Close width={18} height={18} />
            </button>
          </div>
          <nav aria-label="Main" className="flex flex-col gap-1">
            {NAV_LINKS.map((l, i) => (
              <Link key={l.href} href={l.href} onClick={() => setOpen(false)} className="flex items-baseline gap-3.5 font-display text-[52px] uppercase leading-[1.15] text-ink hover:text-accent">
                <span className="font-sans text-xs text-muted">{String(i + 1).padStart(2, "0")}</span>
                {l.label}
              </Link>
            ))}
          </nav>
          {(email || phone) && (
            <div className="mt-auto text-sm leading-7 text-muted">
              {email && <a href={`mailto:${email}`} className="block hover:text-ink">{email}</a>}
              {phone && <a href={`tel:${phone.replace(/\s+/g, "")}`} className="block hover:text-ink">{phone}</a>}
            </div>
          )}
        </div>
      )}
    </header>
  );
}
