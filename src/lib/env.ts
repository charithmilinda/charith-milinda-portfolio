// Reads the website's settings from environment variables.
// Public values may be used anywhere. The secret key lives in src/lib/supabase/admin.ts only.

export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_PUBLISHABLE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** True when the Supabase connection details have been filled in. */
export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_PUBLISHABLE_KEY);

export const BUCKETS = {
  projects: "project-images",
  site: "site-assets",
} as const;
