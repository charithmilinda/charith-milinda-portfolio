import { notFound } from "next/navigation";
import type { GalleryImage } from "@/actions/admin/gallery";
import { ProjectEditor, type EditorProject } from "@/components/admin/ProjectEditor";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/admin";
import { getSiteSettings, storageUrl } from "@/lib/data";
import { SITE_URL } from "@/lib/env";

export const instant = false;
export const metadata = { title: "Edit project" };

export default async function EditProjectPage({ params, searchParams }: PageProps<"/admin/projects/[id]">) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  if (!isUuid(id)) notFound();
  const { supabase } = await requireAdmin();

  const [projectRes, categoriesRes, imagesRes, settings] = await Promise.all([
    supabase
      .from("projects")
      .select(
        "id, title, slug, status, category_id, client_name, location, completion_date, project_stage, short_description, description, responsibilities, tools_used, template_type, template_data, seo_title, seo_description, is_featured, cover_image_id, published_at, updated_at",
      )
      .eq("id", id)
      .maybeSingle(),
    supabase.from("categories").select("id, name").order("display_order"),
    supabase
      .from("project_images")
      .select("id, storage_path, section, caption, alt_text, width, height, size_bytes, display_order")
      .eq("project_id", id)
      .order("display_order"),
    getSiteSettings(),
  ]);
  if (!projectRes.data) notFound();

  const project = projectRes.data as EditorProject;
  const images: GalleryImage[] = (imagesRes.data ?? []).map((img) => ({ ...img, url: storageUrl(img.storage_path) ?? "" }));
  const banner = query.created ? "Project created as a draft. Fill in the details and add photos." : query.duplicated ? "Copy created as a new draft. Photos are not copied: add them in Project Gallery." : undefined;

  return (
    <ProjectEditor
      key={project.id}
      project={{ ...project, responsibilities: project.responsibilities ?? [], tools_used: project.tools_used ?? [], template_data: project.template_data ?? {} }}
      categories={categoriesRes.data ?? []}
      images={images}
      initialTab={typeof query.tab === "string" ? query.tab : "basic"}
      siteHost={new URL(SITE_URL).host}
      siteName={settings.site.site_name}
      banner={banner}
    />
  );
}
