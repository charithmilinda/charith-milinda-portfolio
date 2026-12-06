"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";
import { contactSchema, type ContactField, type ContactState } from "@/lib/contact-schema";

const MAX_PER_HOUR = 5;
const MIN_SECONDS_ON_PAGE = 3;

/**
 * Saves a contact-form message.
 * Spam protection:
 *   1. a hidden "website" field that only robots fill in,
 *   2. a minimum time on the page before sending,
 *   3. at most 5 messages per hour from the same connection.
 * The visitor's IP address is never stored: only a one-way scrambled code.
 */
export async function submitInquiry(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const fields: ContactField[] = ["name", "email", "company", "subject", "message"];
  const values = Object.fromEntries(fields.map((f) => [f, String(formData.get(f) ?? "")])) as Record<ContactField, string>;

  // 1 + 2: robots. Pretend it worked so they don't learn anything.
  const honeypot = String(formData.get("website") ?? "");
  const startedAt = Number(formData.get("started_at") ?? 0);
  if (honeypot || !startedAt || Date.now() - startedAt < MIN_SECONDS_ON_PAGE * 1000) {
    return { status: "success", message: "Thank you. Your message has been sent." };
  }

  const parsed = contactSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: ContactState["fieldErrors"] = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0] as ContactField;
      fieldErrors[key] ??= issue.message;
    }
    return { status: "error", message: "Please check the highlighted fields.", fieldErrors, values };
  }

  const supabase = createAdminClient();
  if (!supabase) {
    console.error("[contact] SUPABASE_SECRET_KEY is not set");
    return { status: "error", message: "Sorry, the form isn't available right now. Please email me directly.", values };
  }

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? "").split(",")[0].trim() || h.get("x-real-ip") || "unknown";
  const salt = process.env.SUPABASE_SECRET_KEY ?? "";
  const ipHash = createHash("sha256").update(`${salt}:${ip}`).digest("hex");

  // 3: rate limit
  const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count, error: countError } = await supabase
    .from("inquiries")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);
  if (countError) console.error("[contact] rate check failed", countError);
  if ((count ?? 0) >= MAX_PER_HOUR) {
    return { status: "error", message: "You've sent several messages recently. Please try again in an hour.", values };
  }

  const { error } = await supabase.from("inquiries").insert({ ...parsed.data, ip_hash: ipHash });
  if (error) {
    console.error("[contact] insert failed", error);
    return { status: "error", message: "Sorry, something went wrong. Please try again in a moment.", values };
  }

  return { status: "success", message: "Thank you. Your message has been sent, and I'll reply as soon as I can." };
}
