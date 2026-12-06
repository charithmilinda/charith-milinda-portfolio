"use server";

import { requireAdmin } from "@/lib/auth";
import { friendlyError, isUuid, refreshSite, type ActionResult } from "@/lib/admin";

const STATUSES = ["new", "read", "replied", "archived"] as const;

export async function setInquiryStatus(ids: string[], status: (typeof STATUSES)[number]): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!ids.length || !ids.every(isUuid) || !STATUSES.includes(status)) return { error: "Nothing selected." };
  const { error } = await supabase.from("inquiries").update({ status }).in("id", ids);
  if (error) return { error: friendlyError(error) };
  refreshSite();
  const label = { new: "unread", read: "read", replied: "replied", archived: "archived" }[status];
  return { ok: ids.length === 1 ? `Marked as ${label}.` : `${ids.length} messages marked as ${label}.` };
}

export async function deleteInquiries(ids: string[]): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  if (!ids.length || !ids.every(isUuid)) return { error: "Nothing selected." };
  const { error } = await supabase.from("inquiries").delete().in("id", ids);
  if (error) return { error: friendlyError(error) };
  refreshSite();
  return { ok: ids.length === 1 ? "Message deleted." : `${ids.length} messages deleted.` };
}
