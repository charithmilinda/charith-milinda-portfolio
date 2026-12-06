"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSessionClient } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/env";

export type AuthState = { error?: string; ok?: string; email?: string };

const loginSchema = z.object({
  email: z.email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Enter your password.").max(200),
});

/** Only internal admin addresses are allowed after login (stops "open redirect" tricks). */
function safeNext(value: FormDataEntryValue | null) {
  const next = typeof value === "string" ? value : "";
  return next.startsWith("/admin") && !next.startsWith("//") ? next : "/admin";
}

export async function signIn(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const parsed = loginSchema.safeParse({ email, password: formData.get("password") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message, email };

  const supabase = await createSessionClient();
  if (!supabase) return { error: "The website isn't connected to Supabase yet. Fill in .env.local first.", email };

  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) {
    // Same message whether the email or the password is wrong, so nobody can guess accounts.
    return { error: "That email and password don't match. Please try again.", email };
  }

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  if (profile?.role !== "admin") {
    await supabase.auth.signOut();
    return { error: "This account doesn't have admin access.", email };
  }

  redirect(safeNext(formData.get("next")));
}

export async function signOut() {
  const supabase = await createSessionClient();
  await supabase?.auth.signOut();
  redirect("/admin/login?signed-out=1");
}

export async function sendResetLink(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const email = String(formData.get("email") ?? "").trim();
  const parsed = z.email().max(254).safeParse(email);
  if (!parsed.success) return { error: "Enter a valid email address.", email };

  const supabase = await createSessionClient();
  if (!supabase) return { error: "The website isn't connected to Supabase yet.", email };

  const { error } = await supabase.auth.resetPasswordForEmail(parsed.data, {
    redirectTo: `${SITE_URL}/admin/auth/confirm?next=/admin/reset-password`,
  });
  if (error && error.status === 429) {
    return { error: "Too many requests. Please wait a minute and try again.", email };
  }
  // Always the same answer, so nobody can find out which emails have accounts.
  return { ok: "If that email belongs to the admin account, a reset link is on its way. Check your inbox (and spam folder).", email };
}

const passwordSchema = z
  .object({
    password: z.string().min(10, "Use at least 10 characters.").max(200),
    confirm: z.string(),
  })
  .refine((v) => v.password === v.confirm, { message: "The two passwords don't match.", path: ["confirm"] });

export async function updatePassword(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = passwordSchema.safeParse({ password: formData.get("password"), confirm: formData.get("confirm") });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  const supabase = await createSessionClient();
  if (!supabase) return { error: "The website isn't connected to Supabase yet." };
  const { data } = await supabase.auth.getUser();
  if (!data.user) return { error: "Your reset link has expired. Please ask for a new one." };

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) {
    return { error: error.code === "same_password" ? "Choose a password you haven't used before." : "Couldn't change the password. Please try again." };
  }
  redirect("/admin?password-changed=1");
}
