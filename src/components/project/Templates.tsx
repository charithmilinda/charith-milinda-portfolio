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
          <ul className="grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f, i) => (
              <li key={i} className="flex gap-4 border-r border-b border-line bg-bg p-6">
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

/* TEMPLATE 06 — Event production: event facts, production & setup, the live event, highlights */
function EventProduction({ project, photos }: Props) {
  const td = project.template_data;
  return (
    <>
      <ProjectTitle project={project} />
      <Cover project={project} />
      <Facts project={project} />
      {(td.technical_specs?.length ?? 0) > 0 && (
        <Part label="The event">
          <Specs items={td.technical_specs ?? []} />
        </Part>
      )}
      <Overview project={project} />
      {photos.group("setup").length > 0 && (
        <Part label="Production">
          <Gallery images={photos.group("setup")} title={project.title} featured={0} label="Production and setup" />
        </Part>
      )}
      {td.execution_details && (
        <Part label="Behind the scenes">
          <RichText text={td.execution_details} />
        </Part>
      )}
      {photos.group("event").length > 0 && (
        <Part label="Live event">
          <Gallery images={photos.group("event")} title={project.title} featured={2} label="The live event" />
        </Part>
      )}
      {photos.group("highlights").length > 0 && (
        <Part label="Highlights">
          <Gallery images={photos.group("highlights")} title={project.title} featured={0} />
        </Part>
      )}
    </>
  );
}

/** Numbered list (features, deliverables). */
function NumberedList({ items }: { items: string[] }) {
  return (
    <ul className="grid border-t border-l border-line sm:grid-cols-2 lg:grid-cols-3">
      {items.map((f, i) => (
        <li key={i} className="flex gap-4 border-r border-b border-line bg-bg p-6">
          <span className="font-display text-xl text-accent">{String(i + 1).padStart(2, "0")}</span>
          <span className="text-[15px] leading-relaxed text-ink-soft">{f}</span>
        </li>
      ))}
    </ul>
  );
}

/* TEMPLATE 07 — Branding & advertising: brief & concept, deliverables, campaign visuals, brand in use, results */
function BrandingAdvertising({ project, photos }: Props) {
  const td = project.template_data;
  const deliverables = td.features ?? [];
  return (
    <>
      <ProjectTitle project={project} />
      <Cover project={project} />
      <Facts project={project} />
      {td.design_details ? (
        <Part label="The brief">
          <h3 className="mb-6 font-display text-[40px] uppercase leading-[1.05]">Brief and <span className="text-accent">concept</span></h3>
          <RichText text={td.design_details} />
        </Part>
      ) : null}
      {deliverables.length > 0 && (
        <Part label="Deliverables">
          <NumberedList items={deliverables} />
        </Part>
      )}
      {photos.group("campaign").length > 0 && (
        <Part label="Campaign">
          <Gallery images={photos.group("campaign")} title={project.title} featured={2} label="Campaign visuals" />
        </Part>
      )}
      {photos.group("applications").length > 0 && (
        <Part label="In use">
          <Gallery images={photos.group("applications")} title={project.title} featured={0} label="Brand in use" />
        </Part>
      )}
      {td.execution_details && (
        <Part label="Results">
          <RichText text={td.execution_details} />
        </Part>
      )}
      <Overview project={project} />
    </>
  );
}

/* TEMPLATE 08 — Graphic design: artwork showcase first, concept, deliverables, process, tools */
function GraphicDesign({ project, photos }: Props) {
  const td = project.template_data;
  const deliverables = td.features ?? [];
  return (
    <>
      <ProjectTitle project={project} />
      <Cover project={project} tall={false} circle={false} />
      <Facts project={project} />
      {photos.group("artwork").length > 0 && (
        <Part label="Artwork">
          <Gallery images={photos.group("artwork")} title={project.title} featured={1} />
        </Part>
      )}
      {td.design_details ? (
        <Part label="Concept">
          <h3 className="mb-6 font-display text-[40px] uppercase leading-[1.05]">Design <span className="text-accent">concept</span></h3>
          <RichText text={td.design_details} />
        </Part>
      ) : null}
      {deliverables.length > 0 && (
        <Part label="Deliverables">
          <NumberedList items={deliverables} />
        </Part>
      )}
      {photos.group("process").length > 0 && (
        <Part label="Process">
          <Gallery images={photos.group("process")} title={project.title} featured={0} label="Process and sketches" />
        </Part>
      )}
      <Overview project={project} />
    </>
  );
}

export const TEMPLATES: Record<TemplateKey, (props: Props) => React.ReactNode> = {
  "exhibition-stand": ExhibitionStand,
  "event-fabrication": EventFabrication,
  "interior-fit-out": InteriorFitOut,
  engineering: Engineering,
  "software-digital": SoftwareDigital,
  "event-production": EventProduction,
  "branding-advertising": BrandingAdvertising,
  "graphic-design": GraphicDesign,
};

