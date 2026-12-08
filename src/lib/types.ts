// Shapes of the data the public website reads from Supabase.
// They mirror the tables created by the Phase 2 SQL scripts.

export type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  display_order: number;
};

export type ProjectImage = {
  id: string;
  project_id: string;
  storage_path: string;
  section: string;
  caption: string | null;
  alt_text: string | null;
  width: number | null;
  height: number | null;
  display_order: number;
  /** Full web address of the photo (worked out from storage_path). */
  url: string;
};

export type TemplateKey =
  | "exhibition-stand"
  | "event-fabrication"
  | "interior-fit-out"
  | "engineering"
  | "software-digital"
  | "event-production"
  | "branding-advertising"
  | "graphic-design";

/** Extra content some templates show. All fields are optional. */
export type TemplateData = {
  technical_details?: string;
  design_details?: string;
  execution_details?: string;
  technical_specs?: { label: string; value: string }[];
  features?: string[];
};

export type ProjectSummary = {
  id: string;
  title: string;
  slug: string;
  short_description: string | null;
  location: string | null;
  completion_date: string | null;
  is_featured: boolean;
  featured_order: number | null;
  display_order: number;
  published_at: string | null;
  updated_at: string;
  category: Pick<Category, "id" | "name" | "slug"> | null;
  cover: ProjectImage | null;
};

export type Project = ProjectSummary & {
  description: string | null;
  client_name: string | null;
  project_stage: "completed" | "ongoing" | "concept" | null;
  template_type: string;
  template_data: TemplateData;
  responsibilities: string[];
  tools_used: string[];
  seo_title: string | null;
  seo_description: string | null;
  images: ProjectImage[];
};

export type Service = {
  id: string;
  title: string;
  description: string | null;
  icon: string | null;
  display_order: number;
};

export type Statistic = { id: string; label: string; value: string | null; display_order: number };

export type Testimonial = {
  id: string;
  person_name: string;
  job_title: string | null;
  company: string | null;
  testimonial: string;
  profile_image_url: string | null;
};

export type SiteSettings = {
  site: {
    site_name: string;
    site_title: string;
    meta_description: string;
    favicon_url: string | null;
    social_image_url: string | null;
  };
  hero: {
    label: string;
    headline: string[];
    description: string;
    button_label: string;
    side_words: string[];
    image_url: string | null;
  };
  about: {
    label: string;
    headline: string[];
    description: string;
    biography: string | null;
    image_url: string | null;
  };
  contact: {
    headline: string[];
    email: string | null;
    phone: string | null;
    location: string | null;
    linkedin: string | null;
    social_links: { label: string; url: string }[];
  };
};
