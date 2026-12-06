import type { ReactNode } from "react";
import { cacheLife } from "next/cache";
import { Header } from "@/components/site/Header";
import { Footer } from "@/components/site/Footer";
import { getSiteSettings } from "@/lib/data";

async function currentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

/** The public website's header and footer around a page. */
export async function SiteChrome({ children }: { children: ReactNode }) {
  const [settings, year] = await Promise.all([getSiteSettings(), currentYear()]);
  return (
    <>
      <div id="top" />
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:bg-accent focus:px-4 focus:py-2 focus:text-white">
        Skip to content
      </a>
      <Header name={settings.site.site_name} email={settings.contact.email} phone={settings.contact.phone} />
      <main id="main">{children}</main>
      <Footer settings={settings} year={year} />
    </>
  );
}
