"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { friendlyError, isUuid, refreshSite, type ActionResult } from "@/lib/admin";
import { BUCKETS } from "@/lib/env";
import { storageUrl } from "@/lib/data";

/*
 * Photo actions for the gallery manager.
 * The photo FILE is sent by your browser straight to Supabase Storage (fast, with a progress bar,
 * and allowed only for the admin by the storage rules). These actions then record the photo's
 * details in the database, or remove the file again.
 */

export type GalleryImage = {
  id: string;
  storage_path: string;
  section: string;
  caption: string | null;
  alt_text: string | null;
  width: number | null;
  height: number | null;
  size_bytes: number | null;
  display_order: number;
  url: string;
};

const uploadSchema = z.object({
  path: z.string().max(500),
  width: z.number().int().positive().max(20000),
  height: z.number().int().positive().max(20000),
  size: z.number().int().positive().max(10 * 1024 * 1024),
  mime: z.enum(["image/jpeg", "image/png", "image/webp", "image/avif"]),
  section: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(40),
  alt: z.string().max(300).optional(),
});

const pathFor = (projectId: string, path: string) =>
  path.startsWith(`${projectId}/`) && /^[0-9a-f-]{36}\/[a-z0-9-]{1,120}\.(webp|jpg|jpeg|png|avif)$/.test(path);

export async function addProjectImage(projectId: string, input: z.input<typeof uploadSchema>): Promise<ActionResult & { image?: GalleryImage }> {
  const { supabase } = await requireAdmin();
  const parsed = uploadSchema.safeParse(input);
  if (!isUuid(projectId) || !parsed.success || !pathFor(projectId, parsed.data.path)) return { error: "That photo couldn't be added." };
  const v = parsed.data;

  const { data: last } = await supabase
    .from("project_images")
    .select("display_order")
    .eq("project_id", projectId)
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const { data, error } = await supabase
    .from("project_images")
    .insert({
      project_id: projectId,
      storage_path: v.path,
      section: v.section,
      width: v.width,
      height: v.height,
      size_bytes: v.size,
      mime_type: v.mime,
      alt_text: v.alt || null,
      display_order: (last?.display_order ?? 0) + 1,
    })
    .select("id, storage_path, section, caption, alt_text, width, height, size_bytes, display_order")
    .single();
  if (error) {
    await supabase.storage.from(BUCKETS.projects).remove([v.path]); // don't leave an orphan file behind
    return { error: friendlyError(error, "the photo") };
  }

  // The first photo becomes the cover automatically.
  const { data: project } = await supabase.from("projects").select("cover_image_id").eq("id", projectId).single();
  if (project && !project.cover_image_id) {
    await supabase.from("projects").update({ cover_image_id: data.id }).eq("id", projectId);
  }

  refreshSite("projects");
  return { ok: "Photo added.", image: { ...data, url: storageUrl(data.storage_path) ?? "" } };
}

const detailsSchema = z.object({
  caption: z.string().trim().max(300, "Captions can be at most 300 characters."),
  alt_text: z.string().trim().max(300, "Alt text can be at most 300 characters."),
  section: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(40),
});

export async function updateImageDetails(imageId: string, input: z.input<typeof detailsSchema>): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = detailsSchema.safeParse(input);
  if (!isUuid(imageId)) return { error: "Unknown photo." };
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };
  const { error } = await supabase
    .from("project_images")
    .update({ caption: parsed.data.caption || null, alt_text: parsed.data.alt_text || null, section: parsed.data.section })
    .eq("id", imageId);
  if (error) return { error: friendlyError(error, "the photo") };
  refreshSite("projects");
  return { ok: "Photo details saved." };
}

export async function setCoverImage(projectId: string, imageId: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(projectId) || !isUuid(imageId)) return { error: "Unknown photo." };
  const { error } = await supabase.from("projects").update({ cover_image_id: imageId }).eq("id", projectId);
  if (error) return { error: friendlyError(error, "the cover photo") };
  refreshSite("projects");
  return { ok: "Cover photo changed." };
}

/** Swap a photo's file for a new one (already uploaded to newPath), keeping its caption, order and cover status. */
export async function replaceProjectImage(
  projectId: string,
  imageId: string,
  input: Omit<z.input<typeof uploadSchema>, "section" | "alt">,
): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = uploadSchema.omit({ section: true, alt: true }).safeParse(input);
  if (!isUuid(projectId) || !isUuid(imageId) || !parsed.success || !pathFor(projectId, parsed.data.path)) return { error: "That photo couldn't be replaced." };

  const { data: old } = await supabase.from("project_images").select("storage_path").eq("id", imageId).eq("project_id", projectId).single();
  if (!old) return { error: "Unknown photo." };

  const { error } = await supabase
    .from("project_images")
    .update({ storage_path: parsed.data.path, width: parsed.data.width, height: parsed.data.height, size_bytes: parsed.data.size, mime_type: parsed.data.mime })
    .eq("id", imageId);
  if (error) {
    await supabase.storage.from(BUCKETS.projects).remove([parsed.data.path]);
    return { error: friendlyError(error, "the photo") };
  }
  await supabase.storage.from(BUCKETS.projects).remove([old.storage_path]);
  refreshSite("projects");
  return { ok: "Photo replaced." };
}

export async function deleteProjectImages(projectId: string, imageIds: string[]): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(projectId) || !imageIds.length || !imageIds.every(isUuid)) return { error: "Nothing selected." };

  const { data: rows } = await supabase.from("project_images").select("id, storage_path").eq("project_id", projectId).in("id", imageIds);
  if (!rows?.length) return { error: "Nothing selected." };

  const { error: storageError } = await supabase.storage.from(BUCKETS.projects).remove(rows.map((r) => r.storage_path));
  if (storageError) return { error: "Couldn't delete the photo files. Please try again." };

  const { error } = await supabase.from("project_images").delete().in("id", rows.map((r) => r.id));
  if (error) return { error: friendlyError(error, "the photos") };

  refreshSite("projects");
  return { ok: rows.length === 1 ? "Photo deleted." : `${rows.length} photos deleted.` };
}

export async function reorderProjectImages(projectId: string, imageIds: string[]): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!isUuid(projectId) || !imageIds.every(isUuid)) return { error: "Couldn't save the new order." };
  const { error } = await supabase.rpc("reorder_project_images", { p_project_id: projectId, p_image_ids: imageIds });
  if (error) return { error: friendlyError(error) };
  refreshSite("projects");
  return { ok: "New order saved." };
}
