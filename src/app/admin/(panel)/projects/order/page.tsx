import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { ProjectOrderLists } from "@/components/admin/ProjectOrderLists";
import { Card, CardTitle } from "@/components/ui/form";
import { requireAdmin } from "@/lib/auth";

export const instant = false;
export const metadata = { title: "Reorder projects" };

export default async function ProjectOrderPage() {
  const { supabase } = await requireAdmin();
  const [all, featured] = await Promise.all([
    supabase.from("projects").select("id, title, status, category:categories(name)").neq("status", "archived").order("display_order").order("published_at", { ascending: false }),
    supabase
      .from("projects")
      .select("id, title, status, category:categories(name)")
      .eq("is_featured", true)
      .neq("status", "archived")
      .order("featured_order", { nullsFirst: false }),
  ]);
  type Row = { id: string; title: string; status: string; category: { name: string } | null };

  return (
    <>
      <nav className="mb-4 text-[13px] text-muted">
        <Link href="/admin/projects" className="hover:text-ink">
          Projects
        </Link>{" "}
        / Reorder
      </nav>
      <PageHeader eyebrow="Projects" title="Reorder projects" />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card>
          <CardTitle>Featured Work (homepage)</CardTitle>
          <p className="mt-2 mb-5 text-sm text-muted">The homepage shows the first three published featured projects. Use the star in the projects list to add or remove one.</p>
          <ProjectOrderLists kind="featured" items={(featured.data ?? []) as unknown as Row[]} />
        </Card>
        <Card>
          <CardTitle>Projects page order</CardTitle>
          <p className="mt-2 mb-5 text-sm text-muted">The order projects appear in on the Projects page and in the Next / Previous arrows.</p>
          <ProjectOrderLists kind="all" items={(all.data ?? []) as unknown as Row[]} />
        </Card>
      </div>
    </>
  );
}
