import type { MetadataRoute } from "next";
import { getPublishedProjects } from "@/lib/data";
import { SITE_URL } from "@/lib/env";

/** /sitemap.xml — lists every public page so search engines can find them. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await getPublishedProjects();
  const pages: MetadataRoute.Sitemap = ["", "/projects", "/about", "/contact"].map((path) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency: "weekly",
    priority: path === "" ? 1 : 0.8,
  }));
  return [
    ...pages,
    ...projects.map((p) => ({
      url: `${SITE_URL}/projects/${p.slug}`,
      lastModified: p.updated_at,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
