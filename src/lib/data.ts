import { cacheLife, cacheTag } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { createPublicClient } from "@/lib/supabase/public";
import { BUCKETS, SUPABASE_URL } from "@/lib/env";
import type {
  Category,
  Project,
  ProjectImage,
  ProjectSummary,
  Service,
  SiteSettings,
  Statistic,
  TemplateData,
  Testimonial,
} from "@/lib/types";

/*
 * Everything the public website reads from the database lives in this file.
 *
 * Each function is cached ("use cache") so pages load instantly. The cache refreshes
 * itself every few minutes, and the admin panel refreshes it immediately
 * whenever you save or publish, using the tags below.
 *
 * If the database can't be reached, functions return empty results instead of
 * crashing, so the website still shows its layout.
 */

export const TAGS = {
  projects: "projects",
  categories: "categories",
  services: "services",
  statistics: "statistics",
  testimonials: "testimonials",
  settings: "settings",
} as const;

/** Full web address of a file stored in Supabase Storage. */
export function storageUrl(path: string | null | undefined, bucket: string = BUCKETS.projects): string | null {
  if (!path || !SUPABASE_URL) return null;
  const safePath = path.split("/").map(encodeURIComponent).join("/");
  return `${SUPABASE_URL}/storage/v1/object/public/${bucket}/${safePath}`;
}

type ImageRow = Omit<ProjectImage, "url">;

function toImage(row: ImageRow | null): ProjectImage | null {
  if (!row) return null;
  return { ...row, url: storageUrl(row.storage_path) ?? "" };
}

const IMAGE_COLUMNS = "id, project_id, storage_path, section, caption, alt_text, width, height, display_order";

// Projects have two links to project_images (their photos, and their cover photo),
// so each link is named explicitly.
const SUMMARY_COLUMNS = `
  id, title, slug, short_description, location, completion_date, is_featured, featured_order,
  display_order, published_at, updated_at,
  category:categories ( id, name, slug ),
  cover:project_images!projects_cover_image_fk ( ${IMAGE_COLUMNS} )
`;

type SummaryRow = Omit<ProjectSummary, "cover"> & { cover: ImageRow | null };

function toSummary(row: SummaryRow): ProjectSummary {
  return { ...row, cover: toImage(row.cover) };
}

function logError(where: string, error: unknown) {
  console.error(`[data] ${where}:`, error);
}

// ---------------------------------------------------------------------------
// Projects
// ---------------------------------------------------------------------------

/** All published projects, in the order set in the admin panel. */
export async function getPublishedProjects(): Promise<ProjectSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.projects);

  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("projects")
    .select(SUMMARY_COLUMNS)
    .eq("status", "published")
    .order("display_order", { ascending: true })
    .order("published_at", { ascending: false });
  if (error) {
    logError("getPublishedProjects", error);
    return [];
  }
  return (data as unknown as SummaryRow[]).map(toSummary);
}

/**
 * The three projects for the homepage. Uses projects marked "featured" first;
 * if fewer than three are featured, fills up with the newest published projects.
 */
export async function getFeaturedProjects(limit = 3): Promise<ProjectSummary[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.projects);

  const all = await getPublishedProjects();
  const featured = all
    .filter((p) => p.is_featured)
    .sort((a, b) => (a.featured_order ?? 9999) - (b.featured_order ?? 9999));
  const rest = all.filter((p) => !p.is_featured);
  return [...featured, ...rest].slice(0, limit);
}

/** One published project with all its photos, or null if it doesn't exist / isn't published. */
export async function getProjectBySlug(slug: string): Promise<Project | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.projects, `project:${slug}`);

  const supabase = createPublicClient();
  if (!supabase) return null;
  return loadProject(supabase, { slug, publishedOnly: true });
}

/**
 * Reads one project with all its photos (not cached).
 * The public site asks for published projects only; the admin draft preview
 * passes its own signed-in connection and can see drafts.
 */
export async function loadProject(
  supabase: SupabaseClient,
  by: { slug: string; publishedOnly: true } | { id: string; publishedOnly: false },
): Promise<Project | null> {
  let query = supabase.from("projects").select(
    `${SUMMARY_COLUMNS},
     description, client_name, project_stage, template_type, template_data,
     responsibilities, tools_used, seo_title, seo_description,
     images:project_images!project_images_project_id_fkey ( ${IMAGE_COLUMNS} )`,
  );
  query = by.publishedOnly ? query.eq("status", "published").eq("slug", by.slug) : query.eq("id", by.id);
  const { data, error } = await query.maybeSingle();
  if (error) {
    logError("loadProject", error);
    return null;
  }
  if (!data) return null;

  const row = data as unknown as SummaryRow & {
    description: string | null;
    client_name: string | null;
    project_stage: Project["project_stage"];
    template_type: string;
    template_data: TemplateData | null;
    responsibilities: string[] | null;
    tools_used: string[] | null;
    seo_title: string | null;
    seo_description: string | null;
    images: ImageRow[] | null;
  };

  const images = (row.images ?? [])
    .map((img) => toImage(img)!)
    .sort((a, b) => a.display_order - b.display_order);

  return {
    ...toSummary(row),
    description: row.description,
    client_name: row.client_name,
    project_stage: row.project_stage,
    template_type: row.template_type,
    template_data: row.template_data ?? {},
    responsibilities: row.responsibilities ?? [],
    tools_used: row.tools_used ?? [],
    seo_title: row.seo_title,
    seo_description: row.seo_description,
    images,
  };
}

/** Previous / next project (in portfolio order) for the arrows at the bottom of a project page. */
export async function getAdjacentProjects(slug: string) {
  const all = await getPublishedProjects();
  const i = all.findIndex((p) => p.slug === slug);
  if (i === -1 || all.length < 2) return { previous: null, next: null };
  return {
    previous: all.at((i - 1 + all.length) % all.length) ?? null,
    next: all.at((i + 1) % all.length) ?? null,
  };
}

/** Up to three other projects, preferring the same category. */
export async function getRelatedProjects(project: Pick<Project, "id" | "category">, limit = 3) {
  const all = (await getPublishedProjects()).filter((p) => p.id !== project.id);
  const same = all.filter((p) => p.category && p.category.id === project.category?.id);
  const others = all.filter((p) => !same.includes(p));
  return [...same, ...others].slice(0, limit);
}

// ---------------------------------------------------------------------------
// Categories, services, statistics, testimonials
// ---------------------------------------------------------------------------

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.categories);

  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("categories")
    .select("id, name, slug, description, display_order")
    .eq("is_active", true)
    .order("display_order");
  if (error) {
    logError("getCategories", error);
    return [];
  }
  return data as Category[];
}

export async function getServices(): Promise<Service[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.services);

  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("services")
    .select("id, title, description, icon, display_order")
    .eq("is_active", true)
    .order("display_order");
  if (error) {
    logError("getServices", error);
    return [];
  }
  return data as Service[];
}

/** Only statistics that have a real value entered. Empty ones are hidden. */
export async function getStatistics(): Promise<Statistic[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.statistics);

  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("statistics")
    .select("id, label, value, display_order")
    .eq("is_active", true)
    .not("value", "is", null)
    .order("display_order");
  if (error) {
    logError("getStatistics", error);
    return [];
  }
  return (data as Statistic[]).filter((s) => s.value && s.value.trim() !== "");
}

export async function getTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.testimonials);

  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, person_name, job_title, company, testimonial, profile_image")
    .eq("is_active", true)
    .order("display_order");
  if (error) {
    logError("getTestimonials", error);
    return [];
  }
  return (data as (Omit<Testimonial, "profile_image_url"> & { profile_image: string | null })[]).map(
    ({ profile_image, ...t }) => ({ ...t, profile_image_url: storageUrl(profile_image, BUCKETS.site) }),
  );
}

// ---------------------------------------------------------------------------
// Website settings (hero, about, contact, SEO)
// ---------------------------------------------------------------------------

/** Used until the database is connected, and for any setting not filled in yet. */
export const DEFAULT_SETTINGS: SiteSettings = {
  site: {
    site_name: "Charith Milinda",
    site_title: "Charith Milinda — Personal Portfolio",
    meta_description: "Building businesses, managing projects and developing digital solutions.",
    favicon_url: null,
    social_image_url: null,
  },
  hero: {
    label: "PERSONAL PORTFOLIO",
    headline: ["ENGINEERING", "BUSINESS", "DIGITAL", "EXPERIENCES"],
    description: "Building businesses, managing projects and developing digital solutions.",
    button_label: "VIEW MY WORK",
    side_words: ["PROJECTS", "FABRICATION", "OPERATIONS", "SOFTWARE"],
    image_url: null,
  },
  about: {
    label: "MY PHILOSOPHY",
    headline: ["ENGINEERING THINKING.", "BUSINESS EXECUTION.", "DIGITAL INNOVATION."],
    description:
      "I believe successful projects and businesses are built through clear planning, practical execution and continuous improvement. My approach combines engineering knowledge, business management and technology to create effective solutions.",
    biography: null,
    image_url: null,
  },
  contact: {
    headline: ["HAVE A PROJECT", "IN MIND?", "LET'S TALK."],
    email: null,
    phone: null,
    location: null,
    linkedin: null,
    social_links: [],
  },
};

type Json = Record<string, unknown>;

const str = (v: unknown, fallback: string) => (typeof v === "string" && v.trim() ? v : fallback);
const optStr = (v: unknown) => (typeof v === "string" && v.trim() ? v.trim() : null);
const strList = (v: unknown, fallback: string[]) =>
  Array.isArray(v) && v.every((x) => typeof x === "string") && v.length ? (v as string[]) : fallback;

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("minutes");
  cacheTag(TAGS.settings);

  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_SETTINGS;
  const { data, error } = await supabase.from("site_settings").select("setting_key, setting_value");
  if (error) {
    logError("getSiteSettings", error);
    return DEFAULT_SETTINGS;
  }
  const byKey = new Map((data ?? []).map((r) => [r.setting_key as string, (r.setting_value ?? {}) as Json]));
  const site = byKey.get("site") ?? {};
  const hero = byKey.get("hero") ?? {};
  const about = byKey.get("about") ?? {};
  const contact = byKey.get("contact") ?? {};
  const d = DEFAULT_SETTINGS;

  const socials = Array.isArray(contact.social_links)
    ? (contact.social_links as Json[])
        .filter((l) => typeof l?.label === "string" && typeof l?.url === "string" && /^https?:\/\//.test(l.url as string))
        .map((l) => ({ label: l.label as string, url: l.url as string }))
    : [];

  return {
    site: {
      site_name: str(site.site_name, d.site.site_name),
      site_title: str(site.site_title, d.site.site_title),
      meta_description: str(site.meta_description, d.site.meta_description),
      favicon_url: storageUrl(optStr(site.favicon_path), BUCKETS.site),
      social_image_url: storageUrl(optStr(site.social_image_path), BUCKETS.site),
    },
    hero: {
      label: str(hero.label, d.hero.label),
      headline: strList(hero.headline, d.hero.headline),
      description: str(hero.description, d.hero.description),
      button_label: str(hero.button_label, d.hero.button_label),
      side_words: strList(hero.side_words, d.hero.side_words),
      image_url: storageUrl(optStr(hero.image_path), BUCKETS.site),
    },
    about: {
      label: str(about.label, d.about.label),
      headline: strList(about.headline, d.about.headline),
      description: str(about.description, d.about.description),
      biography: optStr(about.biography),
      image_url: storageUrl(optStr(about.image_path), BUCKETS.site),
    },
    contact: {
      headline: strList(contact.headline, d.contact.headline),
      email: optStr(contact.email),
      phone: optStr(contact.phone),
      location: optStr(contact.location),
      linkedin: optStr(contact.linkedin),
      social_links: socials,
    },
  };
}
