import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/env";

/** /robots.txt — lets search engines in, keeps them out of the admin area. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
