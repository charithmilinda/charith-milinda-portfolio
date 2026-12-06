"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { friendlyError, isUuid, lines, refreshSite, slugify, text, type ActionResult } from "@/lib/admin";
import { BUCKETS } from "@/lib/env";
import { TEMPLATE_SECTIONS } from "@/lib/templates";

const TEMPLATE_KEYS = Object.keys(TEMPLATE_SECTIONS) as [string, ...string[]];
const slugRule = z
  .string()
  .min(1, "Enter a web address.")
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use only lowercase letters, numbers and single dashes, e.g. expo-stand-2025.");

/** Finds a free web address: "my-project", then "my-project-2", "my-project-3"… */
async function uniqueSlug(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"], base: string, exceptId?: string) {
  const root = base || "project";
  const { data } = await supabase.from("projects").select("id, slug").like("slug", `${root}%`);
  const taken = new Set((data ?? []).filter((r) => r.id !== exceptId).map((r) => r.slug));
  if (!taken.has(root)) return root;
  for (let i = 2; ; i++) if (!taken.has(`${root}-${i}`)) return `${root}-${i}`;
}

// ---------------------------------------------------------------------------
// Create
// ---------------------------------------------------------------------------

const createSchema = z.object({
  title: z.string().trim().min(1, "Give the project a title.").max(160),
  category_id: z.string().refine(isUuid, "Choose a category."),
  template_type: z.enum(TEMPLATE_KEYS),
});

export async function createProject(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = createSchema.safeParse({
    title: formData.get("title"),
    category_id: formData.get("category_id"),
    template_type: formData.get("template_type"),
  });
  if (!parsed.success) {
    return { fieldErrors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])) };
  }

  // New projects go to the top of the list.
  const { data: first } = await supabase.from("projects").select("display_order").order("display_order").limit(1).maybeSingle();
  const slug = await uniqueSlug(supabase, slugify(parsed.data.title));
  const { data, error } = await supabase
    .from("projects")
    .insert({ ...parsed.data, slug, status: "draft", display_order: (first?.display_order ?? 1) - 1 })
    .select("id")
    .single();
  if (error) return { error: friendlyError(error, "the project") };

  redirect(`/admin/projects/${data.id}?created=1`);
}

// ---------------------------------------------------------------------------
// Save (all editor tabs except Gallery and Publishing)
// ---------------------------------------------------------------------------

const optional = (max: number, label: string) => z.string().max(max, `${label} can be at most ${max} characters.`).nullable();

const saveSchema = z.object({
  title: z.string().min(1, "Give the project a title.").max(160, "The title can be at most 160 characters."),
  slug: slugRule,
  category_id: z.string().nullable().refine((v) => v === null || isUuid(v), "Choose a category."),
  client_name: optional(160, "Client name"),
  location: optional(160, "Location"),
  completion_date: z.string().regex(/^\d{4}-\d{2}$/, "Choose a month and year.").nullable(),
  project_stage: z.enum(["completed", "ongoing", "concept"]).nullable(),
  short_description: optional(300, "The short description"),
  description: optional(20000, "The description"),
  responsibilities: z.array(z.string().max(300)).max(40),
  tools_used: z.array(z.string().max(80)).max(60),
  template_type: z.enum(TEMPLATE_KEYS),
  seo_title: optional(70, "The SEO title"),
  seo_description: optional(170, "The SEO description"),
  technical_details: optional(5000, "Technical details"),
  design_details: optional(5000, "Design details"),
  execution_details: optional(5000, "Execution details"),
  technical_specs: z.array(z.object({ label: z.string().max(80), value: z.string().max(200) })).max(40),
  features: z.array(z.string().max(200)).max(40),
});

export async function saveProject(id: string, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return { error: "Unknown project." };

  const specs = lines(formData, "technical_specs").map((line) => {
    const at = line.indexOf(":");
    return at === -1 ? { label: line, value: "" } : { label: line.slice(0, at).trim(), value: line.slice(at + 1).trim() };
  });

  const parsed = saveSchema.safeParse({
    title: text(formData, "title") ?? "",
    slug: (text(formData, "slug") ?? "").toLowerCase(),
    category_id: text(formData, "category_id"),
    client_name: text(formData, "client_name"),
    location: text(formData, "location"),
    completion_date: text(formData, "completion_date"),
    project_stage: text(formData, "project_stage"),
    short_description: text(formData, "short_description"),
    description: text(formData, "description"),
    responsibilities: lines(formData, "responsibilities"),
    tools_used: lines(formData, "tools_used"),
    template_type: text(formData, "template_type"),
    seo_title: text(formData, "seo_title"),
    seo_description: text(formData, "seo_description"),
    technical_details: text(formData, "technical_details"),
    design_details: text(formData, "design_details"),
    execution_details: text(formData, "execution_details"),
    technical_specs: specs,
    features: lines(formData, "features"),
  });
  if (!parsed.success) {
    const fieldErrors = Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message]));
    return { error: "Some fields need attention (marked in red).", fieldErrors };
  }
  const v = parsed.data;

  const { data: clash } = await supabase.from("projects").select("id").eq("slug", v.slug).neq("id", id).maybeSingle();
  if (clash) return { error: "Another project already uses that web address.", fieldErrors: { slug: "Already used by another project." } };

  const template_data = Object.fromEntries(
    Object.entries({
      technical_details: v.technical_details,
      design_details: v.design_details,
      execution_details: v.execution_details,
      technical_specs: v.technical_specs.length ? v.technical_specs : null,
      features: v.features.length ? v.features : null,
    }).filter(([, value]) => value !== null),
  );

  const { error } = await supabase
    .from("projects")
    .update({
      title: v.title,
      slug: v.slug,
      category_id: v.category_id,
      client_name: v.client_name,
      location: v.location,
      completion_date: v.completion_date ? `${v.completion_date}-01` : null,
      project_stage: v.project_stage,
      short_description: v.short_description,
      description: v.description,
      responsibilities: v.responsibilities,
      tools_used: v.tools_used,
      template_type: v.template_type,
      template_data,
      seo_title: v.seo_title,
      seo_description: v.seo_description,
    })
    .eq("id", id);
  if (error) return { error: friendlyError(error, "the project") };

  refreshSite("projects");
  return { ok: "All changes saved." };
}

// ---------------------------------------------------------------------------
// Publishing, featured, duplicate, delete, order
// ---------------------------------------------------------------------------

const idList = z.array(z.string().refine(isUuid)).min(1).max(500);

/** Things a project needs before it can go live. Returns the missing items (empty = ready). */
async function publishProblems(supabase: Awaited<ReturnType<typeof requireAdmin>>["supabase"], ids: string[]) {
  const { data } = await supabase.from("projects").select("id, title, slug, category_id, short_description, cover_image_id").in("id", ids);
  const problems: string[] = [];
  for (const p of data ?? []) {
    const missing = [
      !p.category_id && "a category",
      !p.short_description && "a short description",
      !p.cover_image_id && "a cover photo",
    ].filter(Boolean);
    if (missing.length) problems.push(`"${p.title}" needs ${missing.join(", ")}.`);
  }
  return problems;
}

export async function setProjectStatus(ids: string[], status: "draft" | "published" | "archived"): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = idList.safeParse(ids);
  if (!parsed.success || !["draft", "published", "archived"].includes(status)) return { error: "Nothing selected." };

  if (status === "published") {
    const problems = await publishProblems(supabase, parsed.data);
    if (problems.length) return { error: `Can't publish yet. ${problems.join(" ")}` };
  }

  const { data, error } = await supabase.rpc("set_project_status", { p_project_ids: parsed.data, p_status: status });
  if (error) return { error: friendlyError(error) };

  refreshSite("projects");
  const n = Number(data ?? parsed.data.length);
  const noun = n === 1 ? "Project" : `${n} projects`;
  const done = { published: "published. It's now live on your website.", draft: "moved back to drafts. It's hidden from the website.", archived: "archived. Hidden from the website, kept here." }[status];
  return { ok: `${noun} ${done}` };
}

export async function setFeatured(id: string, featured: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return { error: "Unknown project." };
  let featured_order: number | null = null;
  if (featured) {
    const { data } = await supabase
      .from("projects")
      .select("featured_order")
      .eq("is_featured", true)
      .order("featured_order", { ascending: false, nullsFirst: false })
      .limit(1)
      .maybeSingle();
    featured_order = (data?.featured_order ?? 0) + 1;
  }
  const { error } = await supabase.from("projects").update({ is_featured: featured, featured_order }).eq("id", id);
  if (error) return { error: friendlyError(error) };
  refreshSite("projects");
  return { ok: featured ? "Added to Featured Work on the homepage (when published)." : "Removed from Featured Work." };
}

export async function duplicateProject(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return { error: "Unknown project." };
  const { data, error } = await supabase.rpc("duplicate_project", { p_project_id: id });
  if (error || !data) return { error: friendlyError(error) };
  redirect(`/admin/projects/${data}?duplicated=1`);
}

/** Deletes projects for good: first their photo files in Storage, then the database rows. */
export async function deleteProjects(ids: string[], redirectTo?: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = idList.safeParse(ids);
  if (!parsed.success) return { error: "Nothing selected." };

  const { data: images, error: readError } = await supabase.from("project_images").select("storage_path").in("project_id", parsed.data);
  if (readError) return { error: friendlyError(readError) };
  const paths = (images ?? []).map((i) => i.storage_path);
  for (let i = 0; i < paths.length; i += 900) {
    const { error } = await supabase.storage.from(BUCKETS.projects).remove(paths.slice(i, i + 900));
    if (error) return { error: "Couldn't delete the photo files, so nothing was deleted. Please try again." };
  }

  const { error } = await supabase.from("projects").delete().in("id", parsed.data);
  if (error) return { error: friendlyError(error) };

  refreshSite("projects");
  if (redirectTo === "/admin/projects") redirect("/admin/projects?deleted=1");
  return { ok: parsed.data.length === 1 ? "Project deleted." : `${parsed.data.length} projects deleted.` };
}

export async function reorderProjects(ids: string[], featured: boolean): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = idList.safeParse(ids);
  if (!parsed.success) return { error: "Nothing to reorder." };
  const { error } = await supabase.rpc("reorder_projects", { p_project_ids: parsed.data, p_featured: featured });
  if (error) return { error: friendlyError(error) };
  refreshSite("projects");
  return { ok: "New order saved." };
}
