import { PageHeader } from "@/components/admin/AdminShell";
import { Inbox, type Inquiry } from "@/components/admin/Inbox";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/admin";

export const instant = false;
export const metadata = { title: "Inquiries" };

const FILTERS = ["new", "read", "replied", "archived", "all"] as const;

export default async function InquiriesPage({ searchParams }: PageProps<"/admin/inquiries">) {
  const params = await searchParams;
  const { supabase } = await requireAdmin();
  const filter = FILTERS.includes(params.status as (typeof FILTERS)[number]) ? (params.status as (typeof FILTERS)[number]) : "inbox";
  const openId = typeof params.open === "string" && isUuid(params.open) ? params.open : null;

  let query = supabase.from("inquiries").select("id, name, email, company, subject, message, status, created_at").order("created_at", { ascending: false }).limit(200);
  if (filter === "inbox") query = query.neq("status", "archived");
  else if (filter !== "all") query = query.eq("status", filter);

  const [{ data }, counts] = await Promise.all([
    query,
    Promise.all(
      (["new", "archived"] as const).map((s) => supabase.from("inquiries").select("id", { count: "exact", head: true }).eq("status", s)),
    ),
  ]);

  return (
    <>
      <PageHeader eyebrow="Messages" title="Inquiries" />
      <Inbox
        key={filter}
        inquiries={(data ?? []) as Inquiry[]}
        filter={filter}
        openId={openId}
        newCount={counts[0].count ?? 0}
        archivedCount={counts[1].count ?? 0}
      />
    </>
  );
}
