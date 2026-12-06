"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { signOut } from "@/actions/admin/auth";
import { AdminIcon, type AdminIconName } from "@/components/admin/AdminIcons";
import { cn } from "@/lib/utils";

const NAV: { href: string; label: string; icon: AdminIconName }[] = [
  { href: "/admin", label: "Overview", icon: "overview" },
  { href: "/admin/projects", label: "Projects", icon: "projects" },
  { href: "/admin/categories", label: "Categories", icon: "categories" },
  { href: "/admin/services", label: "Services", icon: "services" },
  { href: "/admin/statistics", label: "Statistics", icon: "statistics" },
  { href: "/admin/profile", label: "About / Profile", icon: "profile" },
  { href: "/admin/testimonials", label: "Testimonials", icon: "testimonials" },
  { href: "/admin/contact", label: "Contact Information", icon: "contact" },
  { href: "/admin/inquiries", label: "Inquiries", icon: "inquiries" },
  { href: "/admin/settings", label: "Website Settings", icon: "settings" },
];

export function AdminShell({ children, name, email, newInquiries }: { children: ReactNode; name: string; email: string; newInquiries: number }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  const nav = (
    <nav aria-label="Admin" className="flex flex-col">
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          onClick={() => setOpen(false)}
          aria-current={isActive(item.href) ? "page" : undefined}
          className={cn(
            "flex items-center gap-3 border-l-2 border-transparent px-3.5 py-[11px] text-sm text-muted hover:bg-[#161616] hover:text-ink",
            isActive(item.href) && "border-accent bg-[#161616] text-ink",
          )}
        >
          <AdminIcon name={item.icon} />
          <span className="flex-1">{item.label}</span>
          {item.href === "/admin/inquiries" && newInquiries > 0 ? (
            <span className="min-w-5 bg-accent px-1.5 text-center text-[11px] leading-5 text-white">{newInquiries}</span>
          ) : null}
        </Link>
      ))}
    </nav>
  );

  const footer = (
    <div className="flex flex-col gap-1 border-t border-line pt-4">
      <p className="truncate px-3.5 pb-2 text-xs text-faint" title={email}>
        Signed in as {name}
      </p>
      <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-3.5 py-2.5 text-sm text-muted hover:text-ink">
        <AdminIcon name="external" /> View live website
      </a>
      <form action={signOut}>
        <button type="submit" className="flex w-full items-center gap-3 px-3.5 py-2.5 text-sm text-muted hover:text-ink">
          <AdminIcon name="logout" /> Log out
        </button>
      </form>
    </div>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      {/* Desktop sidebar */}
      <div className="hidden border-r border-line bg-panel lg:block">
      <aside className="sticky top-0 flex h-dvh flex-col gap-8 overflow-y-auto px-3 py-7">
        <Link href="/admin" className="px-3.5">
          <span className="block font-display text-[22px] leading-none tracking-wide">CHARITH MILINDA</span>
          <span className="mt-1.5 block text-[11px] tracking-[0.2em] text-accent">ADMIN</span>
        </Link>
        <div className="flex-1">{nav}</div>
        {footer}
      </aside>
      </div>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-line bg-panel px-4 py-3 lg:hidden">
        <Link href="/admin" className="font-display text-lg tracking-wide">
          CHARITH MILINDA <span className="text-accent">· ADMIN</span>
        </Link>
        <button type="button" onClick={() => setOpen(true)} className="flex size-10 items-center justify-center text-ink" aria-label="Open menu">
          <AdminIcon name="menu" className="size-6" />
        </button>
      </header>
      {open ? (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <button type="button" className="absolute inset-0 bg-black/70" aria-label="Close menu" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 flex w-[min(86vw,300px)] flex-col gap-6 overflow-y-auto border-r border-line bg-panel px-3 py-5">
            <button type="button" onClick={() => setOpen(false)} className="flex size-10 items-center justify-center self-end" aria-label="Close menu">
              <AdminIcon name="close" className="size-6" />
            </button>
            <div className="flex-1">{nav}</div>
            {footer}
          </div>
        </div>
      ) : null}

      <main className="min-w-0 px-4 py-6 md:px-8 md:py-9 xl:px-12">{children}</main>
    </div>
  );
}

/** Page title row used at the top of every admin page. */
export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        <p className="text-xs tracking-[0.2em] text-muted uppercase">{eyebrow}</p>
        <h1 className="mt-2 font-display text-[clamp(36px,4vw,52px)] leading-none uppercase">{title}</h1>
      </div>
      {children ? <div className="flex flex-wrap items-center gap-3">{children}</div> : null}
    </div>
  );
}
