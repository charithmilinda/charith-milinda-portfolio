import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PreviewBar } from "@/components/admin/PreviewBar";
import { BackLink } from "@/components/project/Blocks";
import { LightboxProvider } from "@/components/project/Lightbox";
import { TEMPLATES } from "@/components/project/Templates";
import { SiteChrome } from "@/components/site/SiteChrome";
import { requireAdmin } from "@/lib/auth";
import { isUuid } from "@/lib/admin";
import { loadProject } from "@/lib/data";
import { groupPhotos, templateKey } from "@/lib/templates";

export const instant = false;
export const metadata: Metadata = { title: "Preview", robots: { index: false, follow: false } };

// Shows a project exactly as it will look on the website, including drafts. Admin only.
export default async function PreviewPage({ params }: PageProps<"/admin/preview/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { supabase } = await requireAdmin();

  const [project, { data: row }] = await Promise.all([
    loadProject(supabase, { id, publishedOnly: false }),
    supabase.from("projects").select("status, category_id, short_description, cover_image_id").eq("id", id).maybeSingle(),
  ]);
  if (!project || !row) notFound();

  const checks = [
    { ok: Boolean(project.title), title: "Title", text: "Every project needs a title." },
    { ok: Boolean(row.category_id), title: "Category", text: "So it appears under the right filter on the Projects page." },
    { ok: Boolean(row.short_description), title: "Short description", text: "Shown on project cards and under the title." },
    { ok: Boolean(row.cover_image_id), title: "Cover photo", text: "Add photos in Project Gallery; the first becomes the cover." },
    { ok: project.images.length >= 3, title: "At least 3 photos", text: "Recommended, not required.", optional: true },
    { ok: Boolean(project.description), title: "Full description", text: "Recommended, not required.", optional: true },
  ];

  const photos = groupPhotos(project);
  const Template = TEMPLATES[templateKey(project.template_type)];

  return (
    <>
      <PreviewBar
        id={project.id}
        title={project.title}
        slug={project.slug}
        status={row.status}
        isFeatured={project.is_featured}
        categoryName={project.category?.name ?? null}
        checks={checks}
      />
      <SiteChrome>
        <BackLink />
        <LightboxProvider images={photos.ordered} title={project.title}>
          <div id="gallery" />
          <Template project={project} photos={photos} />
        </LightboxProvider>
      </SiteChrome>
    </>
  );
}
