import { SiteChrome } from "@/components/site/SiteChrome";

// Layout for the public website pages (home, projects, about, contact).
export default function SiteLayout({ children }: LayoutProps<"/">) {
  return <SiteChrome>{children}</SiteChrome>;
}
