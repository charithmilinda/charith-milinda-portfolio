"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { friendlyError, isUuid, refreshSite, slugify, text, type ActionResult } from "@/lib/admin";
import { BUCKETS } from "@/lib/env";

/*
 * Save / delete / reorder for the simple lists: categories, services, statistics, testimonials.
 * Every action checks that the admin is signed in before touching the database.
 */

type Table = "categories" | "services" | "statistics" | "testimonials";
const TAG: Record<Table, "categories" | "services" | "statistics" | "testimonials"> = {
  categories: "categories",
  services: "services",
  statistics: "statistics",
  testimonials: "testimonials",
};

function issues(error: z.ZodError): ActionResult {
  return {
    error: "Some fields need attention.",
    fieldErrors: Object.fromEntries(error.issues.map((i) => [String(i.path[0]), i.message])),
  };
}

async function upsert(table: Table, id: string | null, values: Record<string, unknown>, extraTags: (keyof typeof TAG | "projects")[] = []): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (id !== null && !isUuid(id)) return { error: "Unknown item." };

  if (id === null) {
    const { data: last } = await supabase.from(table).select("display_order").order("display_order", { ascending: false }).limit(1).maybeSingle();
    const { error } = await supabase.from(table).insert({ ...values, display_order: (last?.display_order ?? 0) + 1 });
    if (error) return { error: friendlyError(error) };
  } else {
    const { error } = await supabase.from(table).update(values).eq("id", id);
    if (error) return { error: friendlyError(error) };
  }
  refreshSite(TAG[table], ...(extraTags as never[]));
  return { ok: id === null ? "Added." : "Saved." };
}

async function remove(table: Table, id: string, extraTags: (keyof typeof TAG | "projects")[] = []): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return { error: "Unknown item." };
  const { error } = await supabase.from(table).delete().eq("id", id);
  if (error) return { error: friendlyError(error) };
  refreshSite(TAG[table], ...(extraTags as never[]));
  return { ok: "Deleted." };
}

async function reorder(table: Table, ids: string[]): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!ids.length || !ids.every(isUuid)) return { error: "Nothing to reorder." };
  const results = await Promise.all(ids.map((id, i) => supabase.from(table).update({ display_order: i + 1 }).eq("id", id)));
  const failed = results.find((r) => r.error);
  if (failed?.error) return { error: friendlyError(failed.error) };
  refreshSite(TAG[table]);
  return { ok: "New order saved." };
}

const bool = (formData: FormData, name: string) => formData.get(name) === "on" || formData.get(name) === "true";

// ---------------------------------------------------------------------------
// Categories
// ---------------------------------------------------------------------------
const categorySchema = z.object({
  name: z.string().min(1, "Enter a name.").max(80, "At most 80 characters."),
  slug: z.string().min(1, "Enter a web address.").max(120).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Lowercase letters, numbers and dashes only."),
  description: z.string().max(500, "At most 500 characters.").nullable(),
  is_active: z.boolean(),
});

export async function saveCategory(id: string | null, formData: FormData): Promise<ActionResult> {
  const name = text(formData, "name") ?? "";
  const parsed = categorySchema.safeParse({
    name,
    slug: text(formData, "slug") ?? slugify(name),
    description: text(formData, "description"),
    is_active: bool(formData, "is_active"),
  });
  if (!parsed.success) return issues(parsed.error);
  return upsert("categories", id, parsed.data, ["projects"]);
}
export async function deleteCategory(id: string) {
  return remove("categories", id, ["projects"]);
}
export async function reorderCategories(ids: string[]) {
  return reorder("categories", ids);
}

// ---------------------------------------------------------------------------
// Services
// ---------------------------------------------------------------------------
const serviceSchema = z.object({
  title: z.string().min(1, "Enter a title.").max(80, "At most 80 characters."),
  description: z.string().max(400, "At most 400 characters.").nullable(),
  icon: z.string().max(60).nullable(),
  is_active: z.boolean(),
});

export async function saveService(id: string | null, formData: FormData): Promise<ActionResult> {
  const parsed = serviceSchema.safeParse({
    title: text(formData, "title") ?? "",
    description: text(formData, "description"),
    icon: text(formData, "icon"),
    is_active: bool(formData, "is_active"),
  });
  if (!parsed.success) return issues(parsed.error);
  return upsert("services", id, parsed.data);
}
export async function deleteService(id: string) {
  return remove("services", id);
}
export async function reorderServices(ids: string[]) {
  return reorder("services", ids);
}

// ---------------------------------------------------------------------------
// Statistics (empty value = hidden on the website)
// ---------------------------------------------------------------------------
const statisticSchema = z.object({
  label: z.string().min(1, "Enter a label.").max(80, "At most 80 characters."),
  value: z.string().max(20, "At most 20 characters, e.g. 120+").nullable(),
  is_active: z.boolean(),
});

export async function saveStatistic(id: string | null, formData: FormData): Promise<ActionResult> {
  const parsed = statisticSchema.safeParse({
    label: text(formData, "label") ?? "",
    value: text(formData, "value"),
    is_active: bool(formData, "is_active"),
  });
  if (!parsed.success) return issues(parsed.error);
  return upsert("statistics", id, parsed.data);
}
export async function deleteStatistic(id: string) {
  return remove("statistics", id);
}
export async function reorderStatistics(ids: string[]) {
  return reorder("statistics", ids);
}

// ---------------------------------------------------------------------------
// Testimonials (hidden until switched on; photo stored in the site-assets bucket)
// ---------------------------------------------------------------------------
const assetPath = z
  .string()
  .max(500)
  .regex(/^[a-z]+\/[a-z0-9-]{1,120}\.(webp|jpg|jpeg|png|avif|ico)$/, "Invalid file.")
  .nullable();

const testimonialSchema = z.object({
  person_name: z.string().min(1, "Enter the person's name.").max(120, "At most 120 characters."),
  job_title: z.string().max(120, "At most 120 characters.").nullable(),
  company: z.string().max(120, "At most 120 characters.").nullable(),
  testimonial: z.string().min(1, "Enter what they said.").max(1500, "At most 1500 characters."),
  profile_image: assetPath,
  is_active: z.boolean(),
});

export async function saveTestimonial(id: string | null, formData: FormData): Promise<ActionResult> {
  const parsed = testimonialSchema.safeParse({
    person_name: text(formData, "person_name") ?? "",
    job_title: text(formData, "job_title"),
    company: text(formData, "company"),
    testimonial: text(formData, "testimonial") ?? "",
    profile_image: text(formData, "profile_image"),
    is_active: bool(formData, "is_active"),
  });
  if (!parsed.success) return issues(parsed.error);

  let oldImage: string | null = null;
  if (id && isUuid(id)) {
    const { supabase } = await requireAdmin();
    const { data } = await supabase.from("testimonials").select("profile_image").eq("id", id).maybeSingle();
    oldImage = data?.profile_image ?? null;
  }
  const result = await upsert("testimonials", id, parsed.data);
  if (!result.error && oldImage && oldImage !== parsed.data.profile_image) {
    const { supabase } = await requireAdmin();
    await supabase.storage.from(BUCKETS.site).remove([oldImage]);
  }
  return result;
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(id)) return { error: "Unknown item." };
  const { data } = await supabase.from("testimonials").select("profile_image").eq("id", id).maybeSingle();
  const result = await remove("testimonials", id);
  if (!result.error && data?.profile_image) await supabase.storage.from(BUCKETS.site).remove([data.profile_image]);
  return result;
}
export async function reorderTestimonials(ids: string[]) {
  return reorder("testimonials", ids);
}
