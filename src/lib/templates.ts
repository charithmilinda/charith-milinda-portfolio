import type { Project, ProjectImage, TemplateKey } from "@/lib/types";

/*
 * The five project page templates and the photo groups each one shows.
 * A new template can be added later by adding an entry here, a row in the
 * project_templates table, and a layout in src/components/project/templates.
 */
export const TEMPLATE_SECTIONS: Record<TemplateKey, { key: string; title: string }[]> = {
  "exhibition-stand": [{ key: "gallery", title: "Project gallery" }],
  "event-fabrication": [
    { key: "fabrication", title: "Fabrication" },
    { key: "process", title: "Production process" },
    { key: "installation", title: "Final installation" },
  ],
  "interior-fit-out": [
    { key: "gallery", title: "Interior photographs" },
    { key: "before", title: "Before" },
    { key: "after", title: "After" },
  ],
  engineering: [
    { key: "gallery", title: "Engineering photographs" },
    { key: "documentation", title: "Technical documentation" },
  ],
  "software-digital": [{ key: "screenshots", title: "Application screenshots" }],
  "event-production": [
    { key: "setup", title: "Production and setup" },
    { key: "event", title: "The live event" },
    { key: "highlights", title: "Highlights" },
  ],
  "branding-advertising": [
    { key: "campaign", title: "Campaign visuals" },
    { key: "applications", title: "Brand in use" },
  ],
  "graphic-design": [
    { key: "artwork", title: "Artwork" },
    { key: "process", title: "Process and sketches" },
  ],
};

export function templateKey(value: string): TemplateKey {
  return (value in TEMPLATE_SECTIONS ? value : "exhibition-stand") as TemplateKey;
}

export type LightboxImage = ProjectImage & { index: number };
export type PhotoGroup = { key: string; title: string; images: LightboxImage[] };

/**
 * Splits a project's photos into the groups its template shows.
 * Photos in a group the template doesn't use go into its first group, so no photo is ever lost.
 * Also returns the single ordered list used by the full-screen viewer (cover photo first).
 */
export function groupPhotos(project: Project) {
  const sections = TEMPLATE_SECTIONS[templateKey(project.template_type)];
  const known = new Set(sections.map((s) => s.key));
  const rest = project.images.filter((img) => img.id !== project.cover?.id);

  const ordered: ProjectImage[] = project.cover ? [project.cover] : [];
  const groups: PhotoGroup[] = sections.map((s, si) => {
    const imgs = rest.filter((img) => img.section === s.key || (si === 0 && !known.has(img.section)));
    return { key: s.key, title: s.title, images: imgs.map((img) => ({ ...img, index: 0 })) };
  });
  for (const g of groups) {
    for (const img of g.images) {
      img.index = ordered.length;
      ordered.push(img);
    }
  }
  const group = (key: string) => groups.find((g) => g.key === key)?.images ?? [];
  return { ordered, groups, group };
}

/** What each template is for, and which extra text fields it shows (used by the admin editor). */
export type TemplateField = "technical_details" | "technical_specs" | "design_details" | "execution_details" | "features";

export const TEMPLATE_INFO: Record<
  TemplateKey,
  { name: string; description: string; fields: TemplateField[]; labels?: Partial<Record<TemplateField, string>> }
> = {
  "exhibition-stand": {
    name: "Exhibition Stand",
    description: "Big cover photo, project facts, the brief and result, then a large photo gallery.",
    fields: [],
  },
  "event-fabrication": {
    name: "Event Fabrication",
    description: "Fabrication, production process and final installation photos, plus technical details.",
    fields: ["technical_details", "technical_specs"],
  },
  "interior-fit-out": {
    name: "Interior Fit-out",
    description: "Interior photographs, design and execution notes, and before / after photos.",
    fields: ["design_details"],
  },
  engineering: {
    name: "Engineering",
    description: "Technical specifications, execution notes, site photos and technical documentation.",
    fields: ["technical_details", "technical_specs", "execution_details"],
  },
  "software-digital": {
    name: "Software / Digital",
    description: "Main screenshot, list of features, application screenshots and the tools used.",
    fields: ["features"],
  },
  "event-production": {
    name: "Event Production",
    description: "Event facts (venue, guests, duration), production and setup photos, the live event and highlights.",
    fields: ["technical_specs", "execution_details"],
    labels: { technical_specs: "Event details (e.g. Venue, Guests, Duration)", execution_details: "Production notes" },
  },
  "branding-advertising": {
    name: "Branding & Advertising",
    description: "The brief and concept, list of deliverables, campaign visuals, the brand in use and the results.",
    fields: ["design_details", "features", "execution_details"],
    labels: { design_details: "Brief and concept", features: "Deliverables", execution_details: "Results" },
  },
  "graphic-design": {
    name: "Graphic Design",
    description: "A large artwork showcase, the design concept, deliverables and process sketches.",
    fields: ["design_details", "features"],
    labels: { design_details: "Design concept", features: "Deliverables" },
  },
};

/** The default template for each category (used when creating a project). */
export const CATEGORY_TEMPLATE: Record<string, TemplateKey> = {
  "exhibition-stands": "exhibition-stand",
  "event-fabrication": "event-fabrication",
  "event-production": "event-production",
  "interior-fit-outs": "interior-fit-out",
  "branding-advertising": "branding-advertising",
  "engineering-projects": "engineering",
  "software-digital-solutions": "software-digital",
  "graphic-designing": "graphic-design",
};
