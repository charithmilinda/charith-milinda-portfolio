import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink, PrevNext, Related } from "@/components/project/Blocks";
import { LightboxProvider } from "@/components/project/Lightbox";
import { TEMPLATES } from "@/components/project/Templates";
import { getAdjacentProjects, getProjectBySlug, getPublishedProjects, getRelatedProjects } from "@/lib/data";
import { groupPhotos, templateKey } from "@/lib/templates";
import { SITE_URL } from "@/lib/env";

// Pre-builds every published project page. New projects are built on their first visit.
export async function generateStaticParams() {
  const projects = await getPublishedProjects();
  // Next.js needs at least one entry; this placeholder simply shows "not found".
  return projects.length ? projects.map((p) => ({ slug: p.slug })) : [{ slug: "coming-soon" }];
}

export async function generateMetadata({ params }: PageProps<"/projects/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Project not found", robots: { index: false } };
  const title = project.seo_title || project.title;
  const description = project.seo_description || project.short_description || undefined;
  return {
    title,
    description,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      url: `/projects/${project.slug}`,
      ...(project.cover ? { images: [{ url: project.cover.url, alt: project.cover.alt_text || project.title }] } : {}),
    },
  };
}

async function ProjectContent({ params }: { params: PageProps<"/projects/[slug]">["params"] }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const [adjacent, related] = await Promise.all([getAdjacentProjects(slug), getRelatedProjects(project)]);
  const photos = groupPhotos(project);
  const Template = TEMPLATES[templateKey(project.template_type)];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.short_description ?? undefined,
    url: `${SITE_URL}/projects/${project.slug}`,
    image: project.cover?.url,
    dateCreated: project.completion_date ?? undefined,
    genre: project.category?.name,
    locationCreated: project.location ?? undefined,
  };

  return (
    <LightboxProvider images={photos.ordered} title={project.title}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <Template project={project} photos={photos} />
      <PrevNext previous={adjacent.previous} next={adjacent.next} />
      <Related projects={related} />
    </LightboxProvider>
  );
}

export default function ProjectPage({ params }: PageProps<"/projects/[slug]">) {
  return (
    <>
      <BackLink />
      <Suspense fallback={<div className="mx-auto h-[70vh] max-w-[1440px] px-5 md:px-12" aria-busy="true" />}>
        <ProjectContent params={params} />
      </Suspense>
    </>
  );
}
