import type { Metadata } from "next";
import { AdminShell } from "@/components/admin/AdminShell";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};

// The admin panel is always worked out fresh for the signed-in admin.
export const instant = false;

export default async function AdminLayout({ children }: LayoutProps<"/admin">) {
  const { supabase, name, user } = await requireAdmin();
  const { count } = await supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", "new");
  return (
    <AdminShell name={name} email={user.email ?? ""} newInquiries={count ?? 0}>
      {children}
    </AdminShell>
  );
}
