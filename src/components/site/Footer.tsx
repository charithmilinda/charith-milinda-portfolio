import Link from "next/link";
import { ArrowUp, LinkedIn, LinkIcon, Mail } from "./Icons";
import type { SiteSettings } from "@/lib/types";

export function Footer({ settings, year }: { settings: SiteSettings; year: number }) {
  const { contact, site } = settings;
  return (
    <footer className="mx-auto flex w-full max-w-[1440px] flex-wrap items-center justify-between gap-4 px-5 py-6 text-[11px] uppercase tracking-[0.12em] text-muted md:px-12">
      <span>
        © {year} {site.site_name}
      </span>
      <div className="flex items-center gap-5">
        {contact.linkedin && (
          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="text-muted hover:text-ink">
            <LinkedIn width={18} height={18} />
          </a>
        )}
        {contact.social_links.map((s) => (
          <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="text-muted hover:text-ink">
            <LinkIcon width={18} height={18} />
          </a>
        ))}
        {contact.email && (
          <a href={`mailto:${contact.email}`} aria-label="Email" className="text-muted hover:text-ink">
            <Mail width={18} height={18} />
          </a>
        )}
      </div>
      <Link href="#top" className="flex items-center gap-2.5 text-ink hover:text-ink">
        Back to top
        <span className="flex size-[22px] items-center justify-center rounded-full bg-accent text-white">
          <ArrowUp width={12} height={12} />
        </span>
      </Link>
    </footer>
  );
}
