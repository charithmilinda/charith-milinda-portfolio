"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { friendlyError, lines, refreshSite, text, type ActionResult } from "@/lib/admin";
import { BUCKETS } from "@/lib/env";

/*
 * Saves the website's settings: homepage hero, about, contact details and site/SEO settings.
 * Each group is stored as one row in the site_settings table.
 */

const assetPath = z
  .string()
  .max(500)
  .regex(/^[a-z]+\/[a-z0-9-]{1,120}\.(webp|jpg|jpeg|png|avif|ico)$/, "Invalid file.")
  .nullable();
const url = z
  .string()
  .max(300)
  .regex(/^https?:\/\/[^\s]+$/i, "Enter a full web address starting with https://")
  .nullable();
const lineList = (max: number, each: number, label: string) =>
  z.array(z.string().max(each, `Each ${label} line can be at most ${each} characters.`)).max(max, `At most ${max} ${label} lines.`);

const SCHEMAS = {
  hero: z.object({
    label: z.string().max(60).nullable(),
    headline: lineList(6, 40, "headline").min(1, "Enter at least one headline line."),
    description: z.string().max(300).nullable(),
    button_label: z.string().max(40).nullable(),
    side_words: lineList(8, 30, "side word"),
    image_path: assetPath,
  }),
  about: z.object({
    label: z.string().max(60).nullable(),
    headline: lineList(6, 60, "headline").min(1, "Enter at least one headline line."),
    description: z.string().max(1200).nullable(),
    biography: z.string().max(10000).nullable(),
    image_path: assetPath,
  }),
  contact: z.object({
    headline: lineList(5, 40, "headline").min(1, "Enter at least one headline line."),
    email: z.email("Enter a valid email address.").max(254).nullable(),
    phone: z.string().max(40).regex(/^[+0-9 ()-]*$/, "Use numbers, spaces, + ( ) and - only.").nullable(),
    location: z.string().max(120).nullable(),
    linkedin: url,
    social_links: z.array(z.object({ label: z.string().min(1).max(40), url: z.string().regex(/^https?:\/\/\S+$/i) })).max(10),
  }),
  site: z.object({
    site_name: z.string().min(1, "Enter your name / site name.").max(80),
    site_title: z.string().min(1, "Enter a site title.").max(70, "At most 70 characters."),
    meta_description: z.string().min(1, "Enter a description.").max(170, "At most 170 characters."),
    favicon_path: assetPath,
    social_image_path: assetPath,
  }),
} as const;

type Key = keyof typeof SCHEMAS;
const IMAGE_FIELDS: Record<Key, string[]> = { hero: ["image_path"], about: ["image_path"], contact: [], site: ["favicon_path", "social_image_path"] };

function read(key: Key, formData: FormData) {
  switch (key) {
    case "hero":
      return {
        label: text(formData, "label"),
        headline: lines(formData, "headline"),
        description: text(formData, "description"),
        button_label: text(formData, "button_label"),
        side_words: lines(formData, "side_words"),
        image_path: text(formData, "image_path"),
      };
    case "about":
      return {
        label: text(formData, "label"),
        headline: lines(formData, "headline"),
        description: text(formData, "description"),
        biography: text(formData, "biography"),
        image_path: text(formData, "image_path"),
      };
    case "contact": {
      const social = lines(formData, "social_links").map((line) => {
        const at = line.indexOf("|");
        return { label: line.slice(0, at).trim(), url: line.slice(at + 1).trim() };
      });
      return {
        headline: lines(formData, "headline"),
        email: text(formData, "email"),
        phone: text(formData, "phone"),
        location: text(formData, "location"),
        linkedin: text(formData, "linkedin"),
        social_links: social,
      };
    }
    case "site":
      return {
        site_name: text(formData, "site_name") ?? "",
        site_title: text(formData, "site_title") ?? "",
        meta_description: text(formData, "meta_description") ?? "",
        favicon_path: text(formData, "favicon_path"),
        social_image_path: text(formData, "social_image_path"),
      };
  }
}

export async function saveSettings(key: Key, formData: FormData): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!(key in SCHEMAS)) return { error: "Unknown settings." };

  const parsed = SCHEMAS[key].safeParse(read(key, formData));
  if (!parsed.success) {
    return {
      error: "Some fields need attention.",
      fieldErrors: Object.fromEntries(parsed.error.issues.map((i) => [String(i.path[0]), i.message])),
    };
  }

  const { data: current } = await supabase.from("site_settings").select("setting_value").eq("setting_key", key).maybeSingle();
  const before = (current?.setting_value ?? {}) as Record<string, unknown>;
  const value = { ...before, ...parsed.data };

  const { error } = await supabase.from("site_settings").upsert({ setting_key: key, setting_value: value, is_public: true }, { onConflict: "setting_key" });
  if (error) return { error: friendlyError(error, "the settings") };

  // Remove pictures that were replaced or removed, so storage doesn't fill up.
  const old = IMAGE_FIELDS[key]
    .map((f) => before[f])
    .filter((p, i): p is string => typeof p === "string" && p !== (value as Record<string, unknown>)[IMAGE_FIELDS[key][i]]);
  if (old.length) await supabase.storage.from(BUCKETS.site).remove(old);

  refreshSite("settings");
  return { ok: "Saved. Your website now shows the changes." };
}
