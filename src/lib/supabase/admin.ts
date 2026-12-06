import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "@/lib/env";

/**
 * A server-only connection that uses the SECRET key and bypasses the security rules.
 * The "server-only" import above makes the build fail if this file is ever used in browser code.
 * Use it only after validating input (e.g. saving a contact-form message).
 */
export function createAdminClient(): SupabaseClient | null {
  const secret = process.env.SUPABASE_SECRET_KEY;
  if (!SUPABASE_URL || !secret) return null;
  return createClient(SUPABASE_URL, secret, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
