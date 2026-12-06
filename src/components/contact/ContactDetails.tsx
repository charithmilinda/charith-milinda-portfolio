import { LinkedIn, LinkIcon, Mail, Phone, Pin } from "@/components/site/Icons";
import type { SiteSettings } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Email, phone, LinkedIn and location. Anything not filled in yet is simply left out. */
export function ContactDetails({ contact, className }: { contact: SiteSettings["contact"]; className?: string }) {
  const rows = [
    contact.email && { icon: <Mail />, label: contact.email, href: `mailto:${contact.email}` },
    contact.phone && { icon: <Phone />, label: contact.phone, href: `tel:${contact.phone.replace(/\s+/g, "")}` },
    contact.linkedin && { icon: <LinkedIn />, label: "LinkedIn", href: contact.linkedin, external: true },
    ...contact.social_links.map((s) => ({ icon: <LinkIcon />, label: s.label, href: s.url, external: true })),
    contact.location && { icon: <Pin />, label: contact.location },
  ].filter(Boolean) as { icon: React.ReactNode; label: string; href?: string; external?: boolean }[];

  if (rows.length === 0) return null;
  return (
    <ul className={cn("flex flex-col gap-6 text-[15px] text-white", className)}>
      {rows.map((r) => (
        <li key={r.label} className="flex items-center gap-4">
          {r.icon}
          {r.href ? (
            <a href={r.href} {...(r.external ? { target: "_blank", rel: "noopener noreferrer" } : {})} className="break-all text-white underline-offset-4 hover:text-white hover:underline">
              {r.label}
            </a>
          ) : (
            <span>{r.label}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
