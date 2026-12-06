import { BeforeAfter, Chips, Cover, Facts, Gallery, Overview, Part, ProjectTitle, Responsibilities, Specs } from "./Blocks";

import { RichText } from "@/components/site/RichText";
import type { groupPhotos } from "@/lib/templates";
import type { Project, TemplateKey } from "@/lib/types";

type Props = { project: Project; photos: ReturnType<typeof groupPhotos> };

/* TEMPLATE 01 — Exhibition stand: big hero photo, intro, facts, large photos, gallery, responsibilities */
function ExhibitionStand({ project, photos }: Props) {
  return (
    <>
      <ProjectTitle project={project} />
      <Cover project={project} />
      <Facts project={project} />
      <Overview project={project} heading={<>The brief and <span className="text-accent">the result</span></>} />
      <Part label="Gallery">
        <Gallery images={photos.group("gallery")} title={project.title} featured={2} label="Project gallery" />
      </Part>
    </>
  );
}

/* TEMPLATE 02 — Event fabrication: main image, overview, fabrication, process, technical details, installation */
function EventFabrication({ project, photos }: Props) {
  const td = project.template_data;
  return (
    <>
      <ProjectTitle project={project} />
      <Cover project={project} />
      <Facts project={project} />
      <Overview project={project} />
      {photos.group("fabrication").length > 0 && (
        <Part label="Fabrication">
          <Gallery images={photos.group("fabrication")} title={project.title} />
        </Part>
      )}
      {photos.group("process").length > 0 && (
        <Part label="Process">
          <Gallery images={photos.group("process")} title={project.title} featured={0} />
        </Part>
      )}
      {(td.technical_details || (td.technical_specs?.length ?? 0) > 0) && (
        <Part label="Technical">
          <div className="flex flex-col gap-8">
            <RichText text={td.technical_details} />
            <Specs items={td.technical_specs ?? []} />
          </div>
        </Part>
      )}
      {photos.group("installation").length > 0 && (
        <Part label="Installation">
          <Gallery images={photos.group("installation")} title={project.title} label="Final installation" />
        </Part>
      )}
    </>
  );
}

/* TEMPLATE 03 — Interior fit-out: large photo, info, design & execution, interior photos, before/after */
function InteriorFitOut({ project, photos }: Props) {
  const td = project.template_data;
  return (
    <>
      <ProjectTitle project={project} />
      <Cover project={project} circle={false} />
      <Facts project={project} />
      <Overview project={project} />
      {td.design_details && (
        <Part label="Design">
          <h3 className="mb-6 font-display text-[40px] uppercase leading-[1.05]">Design and <span className="text-accent">execution</span></h3>
          <RichText text={td.design_details} />
        </Part>
      )}
      {photos.group("gallery").length > 0 && (
        <Part label="Interiors">
          <Gallery images={photos.group("gallery")} title={project.title} />
        </Part>
      )}
      {(photos.group("before").length > 0 || photos.group("after").length > 0) && (
        <Part label="Before / After">
          <BeforeAfter before={photos.group("before")} after={photos.group("after")} title={project.title} />
        </Part>
      )}
    </>
  );
}

/* TEMPLATE 04 — Engineering: overview, technical information, photos, execution, documentation */
function Engineering({ project, photos }: Props) {
  const td = project.template_data;
  return (
    <>
      <ProjectTitle project={project} />
      <Cover project={project} tall={false} />
      <Facts project={project} />
      <Overview project={project} />
      {(td.technical_specs?.length ?? 0) > 0 || td.technical_details ? (
        <Part label="Technical">
          <div className="flex flex-col gap-8">
            <Specs items={td.technical_specs ?? []} />
            <RichText text={td.technical_details} />
          </div>
        </Part>
      ) : null}
      {photos.group("gallery").length > 0 && (
        <Part label="On site">
          <Gallery images={photos.group("gallery")} title={project.title} />
        </Part>
      )}
      {td.execution_details && (
        <Part label="Execution">
          <RichText text={td.execution_details} />
        </Part>
      )}
      {photos.group("documentation").length > 0 && (
        <Part label="Documents">
          <Gallery images={photos.group("documentation")} title={project.title} featured={0} />
        </Part>
      )}
    </>
  );
}

/* TEMPLATE 05 — Software / digital: intro, main screenshot, features, screenshots, tech stack, overview */
function SoftwareDigital({ project, photos }: Props) {
  const features = project.template_data.features ?? [];
  return (
    <>
      <ProjectTitle project={project} />
      <Cover project={project} tall={false} />
      <Facts project={project} />
      {features.length > 0 && (
        <Part label="Features">
          <ul className="grid gap-px border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <li key={i} className="flex gap-4 bg-bg p-6">
                <span className="font-display text-xl text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span className="text-[15px] leading-relaxed text-ink-soft">{f}</span>
              </li>
            ))}
          </ul>
        </Part>
      )}
      {photos.group("screenshots").length > 0 && (
        <Part label="Screens">
          <Gallery images={photos.group("screenshots")} title={project.title} />
        </Part>
      )}
      <Overview
        project={project}
        aside={
          project.tools_used.length > 0 || project.responsibilities.length > 0 ? (
            <div className="flex flex-col gap-6">
              {project.tools_used.length > 0 && (
                <div className="border border-line bg-panel p-7"><Chips title="Technology stack" items={project.tools_used} /></div>
              )}
              {project.responsibilities.length > 0 && <Responsibilities project={{ ...project, tools_used: [] }} />}
            </div>
          ) : null
        }
      />
    </>
  );
}

export const TEMPLATES: Record<TemplateKey, (props: Props) => React.ReactNode> = {
  "exhibition-stand": ExhibitionStand,
  "event-fabrication": EventFabrication,
  "interior-fit-out": InteriorFitOut,
  engineering: Engineering,
  "software-digital": SoftwareDigital,
};

