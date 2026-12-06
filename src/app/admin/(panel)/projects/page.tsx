import Link from "next/link";
import { PageHeader } from "@/components/admin/AdminShell";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { ProjectFilters, ProjectsTable, type ProjectRow } from "@/components/admin/ProjectsTable";
import { buttonVariants } from "@/components/ui/button";
import { Notice } from "@/components/ui/form";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/admin";
import { storageUrl } from "@/lib/data";

export const instant = false;
export const metadata = { title: "Projects" };

const STATUSES = ["draft", "published", "archived"];

export default async function ProjectsPage({ searchParams }: PageProps<"/admin/projects">) {
  const params = await searchParams;
  const { supabase } = await requireAdmin();

  const q = typeof params.q === "string" ? params.q.replace(/[,()%*\\]/g, " ").trim().slice(0, 80) : "";
  const status = typeof params.status === "string" && STATUSES.includes(params.status) ? params.status : "";
  const category = typeof params.category === "string" && isUuid(params.category) ? params.category : "";

  let query = supabase
    .from("projects")
    .select(
      "id, title, slug, status, is_featured, display_order, updated_at, published_at, category:categories(name), cover:project_images!projects_cover_image_fk(storage_path), images:project_images!project_images_project_id_fkey(count)",
    )
    .order("display_order")
    .order("updated_at", { ascending: false });
  if (q) query = query.or(`title.ilike.%${q}%,client_name.ilike.%${q}%,location.ilike.%${q}%`);
  if (status) query = query.eq("status", status);
  else query = query.neq("status", "archived");
  if (category) query = query.eq("category_id", category);

  const [{ data, error }, { data: categories }] = await Promise.all([query, supabase.from("categories").select("id, name").order("display_order")]);

  type Raw = Omit<ProjectRow, "cover_url" | "photo_count"> & { cover: { storage_path: string } | null; images: { count: number }[] };
  const rows: ProjectRow[] = ((data ?? []) as unknown as Raw[]).map(({ cover, images, ...p }) => ({
    ...p,
    cover_url: storageUrl(cover?.storage_path),
    photo_count: images?.[0]?.count ?? 0,
  }));

  return (
    <>
      <PageHeader eyebrow="Content" title="Projects">
        <Link href="/admin/projects/order" className={buttonVariants({ variant: "outline" })}>
          <AdminIcon name="drag" /> Reorder
        </Link>
        <Link href="/admin/projects/new" className={buttonVariants({ variant: "primary" })}>
          <AdminIcon name="plus" /> NEW PROJECT
        </Link>
      </PageHeader>
      {params.deleted ? <Notice tone="ok" className="mb-5">Project deleted.</Notice> : null}
      {error ? <Notice tone="error" className="mb-5">Couldn&apos;t load projects. Please refresh the page.</Notice> : null}
      <ProjectFilters q={q} status={status} category={category} categories={categories ?? []} />
      <ProjectsTable rows={rows} filtered={Boolean(q || status || category)} showingArchived={status === "archived"} />
    </>
  );
}
