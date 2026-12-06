import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { AdminIcon, type AdminIconName } from "@/components/admin/AdminIcons";
import { Badge, Card, CardTitle, Notice } from "@/components/ui/form";
import { buttonVariants } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth";
import { shortDate } from "@/lib/format";

export const instant = false;
export const metadata = { title: "Overview" };

export default async function OverviewPage({ searchParams }: PageProps<"/admin">) {
  const params = await searchParams;
  const { supabase, name } = await requireAdmin();

  const count = (table: string) => supabase.from(table).select("id", { count: "exact", head: true });

  const [total, published, drafts, archived, featured, categories, inquiries, unread, recentProjects, recentInquiries] = await Promise.all([
    count("projects"),
    count("projects").eq("status", "published"),
    count("projects").eq("status", "draft"),
    count("projects").eq("status", "archived"),
    count("projects").eq("is_featured", true).eq("status", "published"),
    count("categories"),
    count("inquiries"),
    count("inquiries").eq("status", "new"),
    supabase
      .from("projects")
      .select("id, title, status, is_featured, updated_at, category:categories(name), images:project_images!project_images_project_id_fkey(count)")
      .order("updated_at", { ascending: false })
      .limit(6),
    supabase.from("inquiries").select("id, name, subject, status, created_at").order("created_at", { ascending: false }).limit(5),
  ]);

  const tiles: { label: string; value: number | null; href: string }[] = [
    { label: "Total projects", value: total.count, href: "/admin/projects" },
    { label: "Published", value: published.count, href: "/admin/projects?status=published" },
    { label: "Drafts", value: drafts.count, href: "/admin/projects?status=draft" },
    { label: "Archived", value: archived.count, href: "/admin/projects?status=archived" },
    { label: "Featured", value: featured.count, href: "/admin/projects/order" },
    { label: "Categories", value: categories.count, href: "/admin/categories" },
    { label: "Inquiries", value: inquiries.count, href: "/admin/inquiries" },
  ];

  const shortcuts: { label: string; href: string; icon: AdminIconName }[] = [
    { label: "Add a new project", href: "/admin/projects/new", icon: "plus" },
    { label: "Reorder projects", href: "/admin/projects/order", icon: "drag" },
    { label: "Edit homepage text", href: "/admin/profile", icon: "profile" },
    { label: "Update contact details", href: "/admin/contact", icon: "contact" },
    { label: "Website settings", href: "/admin/settings", icon: "settings" },
  ];

  type Recent = { id: string; title: string; status: "draft" | "published" | "archived"; is_featured: boolean; updated_at: string; category: { name: string } | null; images: { count: number }[] };
  const projects = (recentProjects.data ?? []) as unknown as Recent[];

  return (
    <>
      <PageHeader eyebrow="Overview" title={`Welcome back${name ? `, ${name.split(" ")[0]}` : ""}`}>
        <Link href="/admin/projects/new" className={buttonVariants({ variant: "primary" })}>
          <AdminIcon name="plus" /> NEW PROJECT
        </Link>
      </PageHeader>

      {params["password-changed"] ? <Notice tone="ok" className="mb-6">Your password has been changed.</Notice> : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-7">
        {tiles.map((t) => (
          <Link key={t.label} href={t.href} className="flex flex-col gap-2.5 border border-line bg-panel p-5 transition-colors hover:border-[#3a3a3a]">
            <span className="text-xs tracking-[0.08em] text-muted uppercase">{t.label}</span>
            <span className="font-display text-[44px] leading-none">{t.value ?? "—"}</span>
          </Link>
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <Card className="p-0 md:p-0">
          <div className="flex items-center justify-between px-5 pt-5 md:px-6">
            <CardTitle>Recently edited projects</CardTitle>
            <Link href="/admin/projects" className="text-sm text-muted hover:text-ink">
              View all projects →
            </Link>
          </div>
          {projects.length ? (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-line text-xs tracking-[0.08em] text-muted uppercase">
                    <th className="px-5 py-3 font-medium md:px-6">Project</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Photos</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Edited</th>
                  </tr>
                </thead>
                <tbody>
                  {projects.map((p) => (
                    <tr key={p.id} className="border-b border-[#1c1c1c] last:border-0">
                      <td className="max-w-[260px] truncate px-5 py-3.5 md:px-6">
                        <Link href={`/admin/projects/${p.id}`} className="hover:text-accent">
                          {p.is_featured ? <span className="mr-1.5 text-accent" title="Featured">★</span> : null}
                          {p.title}
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-muted">{p.category?.name ?? "—"}</td>
                      <td className="px-4 py-3.5 text-muted">{p.images?.[0]?.count ?? 0}</td>
                      <td className="px-4 py-3.5">
                        <Badge tone={p.status}>{p.status}</Badge>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap text-muted">{shortDate(p.updated_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="px-5 py-10 text-muted md:px-6">
              No projects yet.{" "}
              <Link href="/admin/projects/new" className="text-ink underline underline-offset-4">
                Add your first project
              </Link>
              .
            </div>
          )}
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardTitle>Shortcuts</CardTitle>
            <div className="mt-4 flex flex-col gap-2">
              {shortcuts.map((s) => (
                <Link key={s.href} href={s.href} className="flex min-h-11 items-center gap-3 border border-line bg-bg px-4 py-3 text-sm hover:border-accent">
                  <AdminIcon name={s.icon} className="size-[18px] text-accent" />
                  {s.label}
                </Link>
              ))}
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <CardTitle>Recent inquiries</CardTitle>
              {unread.count ? <Badge tone="new">{unread.count} new</Badge> : null}
            </div>
            {recentInquiries.data?.length ? (
              <ul className="mt-4 divide-y divide-[#1c1c1c]">
                {recentInquiries.data.map((m) => (
                  <li key={m.id}>
                    <Link href={`/admin/inquiries?open=${m.id}`} className="flex flex-col gap-1 py-3 hover:text-accent">
                      <span className="flex items-center justify-between gap-3 text-sm">
                        <span className={m.status === "new" ? "font-semibold" : ""}>{m.name}</span>
                        <span className="text-xs text-faint">{shortDate(m.created_at)}</span>
                      </span>
                      <span className="truncate text-sm text-muted">{m.subject}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 text-sm text-muted">No messages yet. They&apos;ll appear here when someone uses your contact form.</p>
            )}
            <Link href="/admin/inquiries" className="mt-3 inline-block text-sm text-muted hover:text-ink">
              Open inbox →
            </Link>
          </Card>
        </div>
      </div>
    </>
  );
}
