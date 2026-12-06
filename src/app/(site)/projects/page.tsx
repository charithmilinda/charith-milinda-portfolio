import type { Metadata } from "next";
import { Container, Eyebrow } from "@/components/site/Section";
import { ProjectGrid } from "@/components/projects/ProjectGrid";
import { ArrowLink } from "@/components/site/ArrowLink";
import { getCategories, getPublishedProjects } from "@/lib/data";
import { pad2 } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Projects",
  description: "Exhibition stands, event fabrication, interiors, engineering, business and software projects.",
  alternates: { canonical: "/projects" },
};

export default async function ProjectsPage() {
  const [projects, categories] = await Promise.all([getPublishedProjects(), getCategories()]);
  const usedCategoryCount = new Set(projects.map((p) => p.category?.id).filter(Boolean)).size;

  return (
    <>
      <Container>
        <header className="flex flex-wrap items-end justify-between gap-8 border-b border-line pb-12 pt-10 md:pt-14">
          <div>
            <Eyebrow>Portfolio</Eyebrow>
            <h1 className="mt-5 font-display text-[clamp(60px,8vw,120px)] uppercase leading-[0.92]">
              <span className="block">Selected</span>
              <span className="block text-accent">projects</span>
            </h1>
          </div>
          <div className="flex max-w-[400px] flex-col gap-5">
            <p className="text-base leading-relaxed text-muted">
              Exhibition stands, fabrication, interiors, engineering, business and software work.
            </p>
            {projects.length > 0 && (
              <dl className="flex gap-8 text-xs uppercase tracking-[0.12em] text-muted">
                <div>
                  <dd className="font-display text-[32px] tracking-normal text-ink">{pad2(projects.length)}</dd>
                  <dt>Projects</dt>
                </div>
                <div>
                  <dd className="font-display text-[32px] tracking-normal text-ink">{pad2(usedCategoryCount)}</dd>
                  <dt>Categories</dt>
                </div>
              </dl>
            )}
          </div>
        </header>

        {projects.length > 0 ? (
          <ProjectGrid projects={projects} categories={categories} />
        ) : (
          <p className="py-24 text-center text-muted">New projects are being added. Please check back soon.</p>
        )}
        <div className="h-16" />
      </Container>

      <section aria-label="Contact" className="border-y border-line">
        <Container className="flex flex-wrap items-center justify-between gap-6 py-14">
          <p className="font-display text-[clamp(36px,4vw,56px)] uppercase leading-none">
            Have a project in mind? <span className="text-accent">Let&apos;s talk.</span>
          </p>
          <ArrowLink href="/contact">Send inquiry</ArrowLink>
        </Container>
      </section>
    </>
  );
}
