import { SiteChrome } from "@/components/site/SiteChrome";
import { NotFoundContent } from "@/components/site/NotFoundContent";

// Shown for any web address that doesn't exist.
export default function NotFound() {
  return (
    <SiteChrome>
      <NotFoundContent />
    </SiteChrome>
  );
}
