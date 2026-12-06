import "server-only";
import { refresh, updateTag } from "next/cache";
import { TAGS } from "@/lib/data";
export { slugify } from "@/lib/utils";

export type { ActionResult } from "@/lib/admin-types";

/**
 * After a save: make the public website show the change straight away (for the given
 * parts of the site), and redraw the admin page you're on.
 */
export function refreshSite(...tags: (keyof typeof TAGS)[]) {
  for (const tag of tags) updateTag(TAGS[tag]);
  refresh();
}

/** Turns a database error into a message a person can act on. */
export function friendlyError(error: { code?: string; message?: string } | null, what = "this"): string {
  if (!error) return "Something went wrong. Please try again.";
  if (error.code === "23505") return `That web address (slug) or name is already used. Choose a different one.`;
  if (error.code === "23514") return `One of the fields in ${what} is too long or in the wrong format.`;
  if (error.code === "42501") return "You don't have permission to do that. Please sign in again.";
  if (error.code === "23503") return `${what} is still linked to something else.`;
  console.error("[admin]", error);
  return "Something went wrong while saving. Please try again.";
}

/** Reads a text field from a form: trimmed, or null when empty. */
export function text(formData: FormData, name: string): string | null {
  const v = formData.get(name);
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t === "" ? null : t;
}

/** Reads a multi-line field into a list, one item per line, skipping blank lines. */
export function lines(formData: FormData, name: string): string[] {
  return (text(formData, name) ?? "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

export const isUuid = (v: unknown): v is string =>
  typeof v === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

/** Raw settings rows for the admin forms (file paths, not web addresses). */
export async function readSettings(supabase: import("@supabase/supabase-js").SupabaseClient) {
  const { data } = await supabase.from("site_settings").select("setting_key, setting_value");
  const byKey = Object.fromEntries((data ?? []).map((r) => [r.setting_key, (r.setting_value ?? {}) as Record<string, unknown>]));
  const get = (key: string) => byKey[key] ?? {};
  const s = (v: unknown) => (typeof v === "string" ? v : "");
  const list = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  return { get, s, list };
}
