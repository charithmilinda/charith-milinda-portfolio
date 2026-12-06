import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { createSessionClient } from "@/lib/supabase/server";

/*
 * The admin "gatekeeper". Every admin page and every admin save action calls requireAdmin().
 * It asks Supabase who is signed in (the answer can't be faked by the browser), then checks
 * that this account's role is "admin" in the profiles table. Anyone else is sent away.
 */

export type AdminSession = { supabase: SupabaseClient; user: User; name: string };

type Lookup =
  | { state: "admin"; session: AdminSession }
  | { state: "signed-out" | "not-admin" | "not-configured" };

const lookup = cache(async (): Promise<Lookup> => {
  await connection(); // always checked fresh, never saved into a pre-built page
  const supabase = await createSessionClient();
  if (!supabase) return { state: "not-configured" };

  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return { state: "signed-out" };

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profile?.role !== "admin") return { state: "not-admin" };

  return {
    state: "admin",
    session: { supabase, user: data.user, name: profile.full_name || data.user.email || "Admin" },
  };
});

/** Use in admin pages and server actions. Redirects to the login page unless the admin is signed in. */
export async function requireAdmin(): Promise<AdminSession> {
  const result = await lookup();
  if (result.state === "admin") return result.session;
  if (result.state === "not-admin") redirect("/admin/login?error=not-admin");
  if (result.state === "not-configured") redirect("/admin/login?error=setup");
  redirect("/admin/login");
}

/** True when the visitor is signed in as the admin (used on the login page to skip the form). */
export async function isAdminSignedIn() {
  return (await lookup()).state === "admin";
}
