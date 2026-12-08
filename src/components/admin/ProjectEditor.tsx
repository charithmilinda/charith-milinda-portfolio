"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { deleteProjects, duplicateProject, saveProject, setFeatured, setProjectStatus } from "@/actions/admin/projects";
import type { GalleryImage } from "@/actions/admin/gallery";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { GalleryManager } from "@/components/admin/GalleryManager";
import { CountedInput, ListInput, RichTextArea, SpecsInput } from "@/components/admin/inputs";
import { Button, buttonVariants } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Badge, Field, Input, Notice, Select } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { TEMPLATE_INFO, TEMPLATE_SECTIONS, templateKey } from "@/lib/templates";
import type { TemplateData, TemplateKey } from "@/lib/types";
import { cn, slugify } from "@/lib/utils";

export type EditorProject = {
  id: string;
  title: string;
  slug: string;
  status: "draft" | "published" | "archived";
  category_id: string | null;
  client_name: string | null;
  location: string | null;
  completion_date: string | null;
  project_stage: "completed" | "ongoing" | "concept" | null;
  short_description: string | null;
  description: string | null;
  responsibilities: string[];
  tools_used: string[];
  template_type: string;
  template_data: TemplateData;
  seo_title: string | null;
  seo_description: string | null;
  is_featured: boolean;
  cover_image_id: string | null;
  published_at: string | null;
  updated_at: string;
};

const TABS = [
  { key: "basic", label: "Basic Information" },
  { key: "details", label: "Project Details" },
  { key: "gallery", label: "Project Gallery" },
  { key: "template", label: "Project Template" },
  { key: "seo", label: "SEO Settings" },
  { key: "publishing", label: "Publishing" },
] as const;
type TabKey = (typeof TABS)[number]["key"];

export function ProjectEditor({
  project,
  categories,
  images,
  initialTab,
  siteHost,
  siteName,
  banner,
}: {
  project: EditorProject;
  categories: { id: string; name: string }[];
  images: GalleryImage[];
  initialTab: string;
  siteHost: string;
  siteName: string;
  banner?: string;
}) {
  const [tab, setTab] = useState<TabKey>(TABS.some((t) => t.key === initialTab) ? (initialTab as TabKey) : "basic");
  const [dirty, setDirty] = useState(false);
  const [saving, startSaving] = useTransition();
  const [result, setResult] = useState<{ ok?: string; error?: string; fieldErrors?: Record<string, string> } | null>(banner ? { ok: banner } : null);
  const formRef = useRef<HTMLFormElement>(null);

  // Fields that other parts of the editor react to.
  const [title, setTitle] = useState(project.title);
  const [slug, setSlug] = useState(project.slug);
  const [slugTouched, setSlugTouched] = useState(project.status !== "draft" || project.slug !== slugify(project.title));
  const [shortDescription, setShortDescription] = useState(project.short_description ?? "");
  const [seoTitle, setSeoTitle] = useState(project.seo_title ?? "");
  const [seoDescription, setSeoDescription] = useState(project.seo_description ?? "");
  const [template, setTemplate] = useState<TemplateKey>(templateKey(project.template_type));

  const markDirty = () => setDirty(true);
  const errors = result?.fieldErrors ?? {};
  const td = project.template_data ?? {};
  const fields = TEMPLATE_INFO[template].fields;
  const fieldLabel = (key: keyof NonNullable<(typeof TEMPLATE_INFO)[TemplateKey]["labels"]>, fallback: string) => TEMPLATE_INFO[template].labels?.[key] ?? fallback;

  // Ask before leaving the page with unsaved changes.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function changeTab(key: TabKey) {
    setTab(key);
    const url = new URL(window.location.href);
    url.searchParams.set("tab", key);
    url.searchParams.delete("created");
    url.searchParams.delete("duplicated");
    window.history.replaceState(window.history.state, "", url);
  }

  function save() {
    const form = formRef.current;
    if (!form) return;
    const data = new FormData(form);
    startSaving(async () => {
      const r = await saveProject(project.id, data);
      setResult(r);
      if (!r.error) setDirty(false);
      else if (r.fieldErrors) {
        // Jump to the tab with the first problem.
        const first = Object.keys(r.fieldErrors)[0];
        const where: Record<string, TabKey> = { seo_title: "seo", seo_description: "seo", description: "details", responsibilities: "details", tools_used: "details" };
        changeTab(where[first] ?? (fields.includes(first as never) ? "template" : "basic"));
      }
    });
  }

  function runAction(action: () => Promise<{ ok?: string; error?: string }>) {
    return action().then((r) => {
      setResult(r);
      return r;
    });
  }

  const previewHref = `/admin/preview/${project.id}`;
  const monthValue = project.completion_date ? project.completion_date.slice(0, 7) : "";

  return (
    <>
      {/* Header */}
      <div className="mb-6 flex flex-col gap-5">
        <nav className="text-[13px] text-muted" aria-label="Breadcrumb">
          <Link href="/admin/projects" className="hover:text-ink">
            Projects
          </Link>{" "}
          / Edit project
        </nav>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <Badge tone={project.status}>{project.status}</Badge>
              <span className={cn("text-[13px]", dirty ? "text-[#ffb35c]" : "text-faint")} aria-live="polite">
                {saving ? "Saving…" : dirty ? "Unsaved changes" : "All changes saved"}
              </span>
            </div>
            <h1 className="mt-2 max-w-4xl font-display text-[clamp(32px,3.6vw,48px)] leading-[1.02] break-words uppercase">{title || "Untitled project"}</h1>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link href={previewHref} className={buttonVariants({ variant: "ghost" })}>
              <AdminIcon name="eye" /> Preview
            </Link>
            <Button variant="outline" onClick={save} disabled={saving}>
              {saving ? "Saving…" : project.status === "published" ? "Save changes" : "Save draft"}
            </Button>
            {project.status !== "published" ? (
              <Link
                href={previewHref}
                className={buttonVariants({ variant: "primary" })}
                onClick={(e) => {
                  if (dirty && !window.confirm("You have unsaved changes. Leave without saving them?")) e.preventDefault();
                }}
              >
                Publish…
              </Link>
            ) : (
              <Button asChild variant="ghost">
                <a href={`/projects/${project.slug}`} target="_blank" rel="noreferrer">
                  <AdminIcon name="external" /> View live
                </a>
              </Button>
            )}
          </div>
        </div>
      </div>

      {result?.error ? <Notice tone="error" className="mb-5">{result.error}</Notice> : result?.ok ? <Notice tone="ok" className="mb-5">{result.ok}</Notice> : null}

      {/* Tabs */}
      <div role="tablist" aria-label="Project editor sections" className="mb-7 flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((t, i) => (
          <button
            key={t.key}
            role="tab"
            id={`tab-${t.key}`}
            aria-selected={tab === t.key}
            aria-controls={`panel-${t.key}`}
            onClick={() => changeTab(t.key)}
            className={cn(
              "-mb-px shrink-0 border-b-2 px-3.5 py-3 text-sm whitespace-nowrap",
              tab === t.key ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink",
            )}
          >
            <span className="mr-1.5 text-faint">{String(i + 1).padStart(2, "0")}</span>
            {t.label}
          </button>
        ))}
      </div>

      <form
        ref={formRef}
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        onChange={markDirty}
        onInput={markDirty}
        noValidate
      >
        {/* 01 BASIC */}
        <Panel id="basic" active={tab}>
          <div className="grid gap-6 lg:grid-cols-2">
            <Field label="Project title" htmlFor="title" required error={errors.title} className="lg:col-span-2">
              <Input
                id="title"
                name="title"
                value={title}
                maxLength={160}
                aria-invalid={Boolean(errors.title)}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (!slugTouched) setSlug(slugify(e.target.value));
                }}
              />
            </Field>
            <Field
              label="Web address (slug)"
              htmlFor="slug"
              required
              error={errors.slug}
              hint={slugTouched ? "Changing this after publishing breaks links people have shared." : "Filled in automatically from the title. You can change it."}
              className="lg:col-span-2"
            >
              <div className="flex">
                <span className="flex items-center border border-r-0 border-line bg-panel px-3 text-sm text-faint">/projects/</span>
                <Input
                  id="slug"
                  name="slug"
                  value={slug}
                  maxLength={120}
                  aria-invalid={Boolean(errors.slug)}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"));
                  }}
                />
              </div>
            </Field>
            <Field label="Category" htmlFor="category_id" required error={errors.category_id}>
              <Select id="category_id" name="category_id" defaultValue={project.category_id ?? ""}>
                <option value="">Choose a category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Client name" htmlFor="client_name" hint="Optional" error={errors.client_name}>
              <Input id="client_name" name="client_name" defaultValue={project.client_name ?? ""} maxLength={160} />
            </Field>
            <Field label="Location" htmlFor="location" error={errors.location}>
              <Input id="location" name="location" defaultValue={project.location ?? ""} maxLength={160} placeholder="e.g. Colombo, Sri Lanka" />
            </Field>
            <div className="grid grid-cols-2 gap-4">
              <Field label="Completion date" htmlFor="completion_date" error={errors.completion_date}>
                <Input id="completion_date" name="completion_date" type="month" defaultValue={monthValue} />
              </Field>
              <Field label="Stage" htmlFor="project_stage">
                <Select id="project_stage" name="project_stage" defaultValue={project.project_stage ?? ""}>
                  <option value="">Not shown</option>
                  <option value="completed">Completed</option>
                  <option value="ongoing">Ongoing</option>
                  <option value="concept">Concept</option>
                </Select>
              </Field>
            </div>
            <Field
              label="Short description"
              htmlFor="short_description"
              required
              error={errors.short_description}
              hint="One or two sentences. Shown on project cards and under the title."
              className="lg:col-span-2"
            >
              <CountedInput id="short_description" name="short_description" value={shortDescription} onChange={setShortDescription} max={300} multiline />
            </Field>
          </div>
        </Panel>

        {/* 02 DETAILS */}
        <Panel id="details" active={tab}>
          <div className="flex flex-col gap-7">
            <Field label="Full description" htmlFor="description" error={errors.description} hint="Use the buttons for bold, headings and lists. Leave a blank line between paragraphs.">
              <RichTextArea id="description" name="description" defaultValue={project.description} maxLength={20000} rows={14} />
            </Field>
            <Field label="My role and responsibilities" htmlFor="responsibilities-new" error={errors.responsibilities}>
              <ListInput id="responsibilities-new" name="responsibilities" initial={project.responsibilities} placeholder="e.g. Managed fabrication and installation" addLabel="Add responsibility" onChange={markDirty} />
            </Field>
            <Field label="Technologies, tools and materials" htmlFor="tools-new" error={errors.tools_used}>
              <ListInput id="tools-new" name="tools_used" initial={project.tools_used} placeholder="e.g. AutoCAD, MDF, LED lighting" chips maxLength={80} max={60} onChange={markDirty} />
            </Field>
          </div>
        </Panel>

        {/* 04 TEMPLATE */}
        <Panel id="template" active={tab}>
          <p className="mb-5 text-muted">Choose how this project&apos;s page is laid out. You can change it any time; your photos and text are kept.</p>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4" role="radiogroup" aria-label="Template">
            {(Object.keys(TEMPLATE_INFO) as TemplateKey[]).map((key, i) => (
              <label
                key={key}
                className={cn(
                  "flex cursor-pointer flex-col gap-2 border p-4 transition-colors",
                  template === key ? "border-accent bg-[#1a0d0f]" : "border-line bg-panel hover:border-[#3a3a3a]",
                )}
              >
                <input type="radio" name="template_type" value={key} checked={template === key} onChange={() => setTemplate(key)} className="sr-only" />
                <span className="text-xs text-faint">TEMPLATE {String(i + 1).padStart(2, "0")}</span>
                <span className="font-display text-xl leading-tight uppercase">{TEMPLATE_INFO[key].name}</span>
                <span className="text-[13px] leading-relaxed text-muted">{TEMPLATE_INFO[key].description}</span>
                <span className="mt-auto pt-2 text-xs text-faint">Photo groups: {TEMPLATE_SECTIONS[key].map((s) => s.title).join(", ")}</span>
              </label>
            ))}
          </div>

          <div className="mt-8 flex flex-col gap-7">
            {fields.length === 0 ? <p className="text-sm text-faint">This template doesn&apos;t need any extra text.</p> : null}
            <TemplateField show={fields.includes("technical_details")} label={fieldLabel("technical_details", "Technical details")} htmlFor="technical_details" error={errors.technical_details}>
              <RichTextArea id="technical_details" name="technical_details" defaultValue={td.technical_details} maxLength={5000} rows={6} />
            </TemplateField>
            <TemplateField show={fields.includes("technical_specs")} label={fieldLabel("technical_specs", "Technical specifications")} htmlFor="" error={errors.technical_specs}>
              <SpecsInput name="technical_specs" initial={td.technical_specs ?? []} onChange={markDirty} />
            </TemplateField>
            <TemplateField show={fields.includes("design_details")} label={fieldLabel("design_details", "Design and execution details")} htmlFor="design_details" error={errors.design_details}>
              <RichTextArea id="design_details" name="design_details" defaultValue={td.design_details} maxLength={5000} rows={6} />
            </TemplateField>
            <TemplateField show={fields.includes("execution_details")} label={fieldLabel("execution_details", "Execution details")} htmlFor="execution_details" error={errors.execution_details}>
              <RichTextArea id="execution_details" name="execution_details" defaultValue={td.execution_details} maxLength={5000} rows={6} />
            </TemplateField>
            <TemplateField show={fields.includes("features")} label={fieldLabel("features", "Key features")} htmlFor="features-new" error={errors.features}>
              <ListInput id="features-new" name="features" initial={td.features ?? []} placeholder="e.g. Real-time stock tracking" addLabel="Add feature" maxLength={200} onChange={markDirty} />
            </TemplateField>
          </div>
        </Panel>

        {/* 05 SEO */}
        <Panel id="seo" active={tab}>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="flex flex-col gap-6">
              <Field label="SEO title" htmlFor="seo_title" error={errors.seo_title} hint="Leave empty to use the project title. Best under 60 characters.">
                <CountedInput id="seo_title" name="seo_title" value={seoTitle} onChange={setSeoTitle} max={60} />
              </Field>
              <Field label="SEO description" htmlFor="seo_description" error={errors.seo_description} hint="Leave empty to use the short description. Best under 160 characters.">
                <CountedInput id="seo_description" name="seo_description" value={seoDescription} onChange={setSeoDescription} max={160} multiline />
              </Field>
            </div>
            <div>
              <p className="mb-3 text-[13px] font-medium text-ink-soft">How it may look in Google</p>
              <div className="bg-white p-5 font-[arial,sans-serif] text-[#202124]">
                <p className="truncate text-[13px] text-[#4d5156]">
                  {siteHost} › projects › {slug || "…"}
                </p>
                <p className="mt-1 line-clamp-1 text-[19px] text-[#1a0dab]">
                  {seoTitle || title || "Project title"} | {siteName}
                </p>
                <p className="mt-1 line-clamp-2 text-[14px] leading-snug text-[#4d5156]">{seoDescription || shortDescription || "The description appears here…"}</p>
              </div>
              <p className="mt-3 text-[13px] text-faint">The picture shown when the page is shared is the project&apos;s cover photo.</p>
            </div>
          </div>
        </Panel>
      </form>

      {/* 03 GALLERY (saves on its own) */}
      <Panel id="gallery" active={tab}>
        <GalleryManager
          projectId={project.id}
          images={images}
          coverId={project.cover_image_id}
          sections={TEMPLATE_SECTIONS[template]}
          previewHref={`${previewHref}#gallery`}
        />
      </Panel>

      {/* 06 PUBLISHING (saves on its own) */}
      <Panel id="publishing" active={tab}>
        <Publishing project={project} dirty={dirty} imageCount={images.length} previewHref={previewHref} runAction={runAction} />
      </Panel>

      {tab !== "gallery" && tab !== "publishing" ? (
        <div className="sticky bottom-0 z-10 mt-10 -mx-4 flex items-center justify-end gap-3 border-t border-line bg-bg/95 px-4 py-4 backdrop-blur md:-mx-8 md:px-8 xl:-mx-12 xl:px-12">
          <span className="mr-auto text-[13px] text-faint">{dirty ? "You have unsaved changes." : "Everything is saved."}</span>
          <Button variant="primary" onClick={save} disabled={saving}>
            {saving ? "Saving…" : "Save changes"}
          </Button>
        </div>
      ) : null}
    </>
  );
}

function Panel({ id, active, children }: { id: TabKey; active: TabKey; children: ReactNode }) {
  return (
    <section role="tabpanel" id={`panel-${id}`} aria-labelledby={`tab-${id}`} hidden={active !== id}>
      {children}
    </section>
  );
}

function TemplateField({ show, children, ...field }: { show: boolean; label: string; htmlFor: string; error?: string; children: ReactNode }) {
  // Hidden fields stay in the form, so switching templates never loses text.
  return (
    <div hidden={!show}>
      <Field {...field}>{children}</Field>
    </div>
  );
}

function Publishing({
  project,
  dirty,
  imageCount,
  previewHref,
  runAction,
}: {
  project: EditorProject;
  dirty: boolean;
  imageCount: number;
  previewHref: string;
  runAction: (a: () => Promise<{ ok?: string; error?: string }>) => Promise<{ ok?: string; error?: string }>;
}) {
  const [featured, setFeaturedState] = useState(project.is_featured);
  const [pending, startTransition] = useTransition();
  const statuses = [
    { key: "draft", title: "Draft", text: "Only you can see it." },
    { key: "published", title: "Published", text: "Live on the website." },
    { key: "archived", title: "Archived", text: "Hidden from the website, kept here." },
  ] as const;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="flex flex-col gap-5 border border-line bg-panel p-6">
        <p className="text-xs tracking-[0.14em] text-muted">STATUS</p>
        <ul className="flex flex-col gap-2">
          {statuses.map((s) => (
            <li key={s.key} className={cn("flex items-center gap-3 border px-4 py-3", project.status === s.key ? "border-accent" : "border-line")}>
              <span className={cn("size-3 rounded-full border", project.status === s.key ? "border-accent bg-accent" : "border-[#4a4a4a]")} />
              <span className="font-medium">{s.title}</span>
              <span className="text-sm text-muted">— {s.text}</span>
            </li>
          ))}
        </ul>
        {dirty ? <Notice tone="error">Save your changes before changing the status.</Notice> : null}
        <div className="flex flex-wrap gap-2.5">
          {project.status !== "published" ? (
            <Link href={previewHref} className={cn(buttonVariants({ variant: "primary" }), dirty && "pointer-events-none opacity-50")}>
              Preview and publish…
            </Link>
          ) : (
            <Confirm
              title="Unpublish?"
              description={`"${project.title}" will be removed from your website straight away and kept as a draft.`}
              confirmLabel="Yes, unpublish"
              onConfirm={() => runAction(() => setProjectStatus([project.id], "draft"))}
            >
              <Button variant="outline" disabled={dirty}>
                Unpublish
              </Button>
            </Confirm>
          )}
          {project.status !== "archived" ? (
            <Confirm
              title="Archive project?"
              description="It will be hidden from the website but kept here. You can restore it any time."
              confirmLabel="Yes, archive"
              onConfirm={() => runAction(() => setProjectStatus([project.id], "archived"))}
            >
              <Button variant="ghost" disabled={dirty}>
                <AdminIcon name="archive" /> Archive
              </Button>
            </Confirm>
          ) : (
            <Button variant="outline" disabled={dirty || pending} onClick={() => startTransition(async () => void (await runAction(() => setProjectStatus([project.id], "draft"))))}>
              <AdminIcon name="restore" /> Restore as draft
            </Button>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex items-start justify-between gap-6 border border-line bg-panel p-6">
          <div>
            <p className="font-medium">Featured on the homepage</p>
            <p className="mt-1 text-sm text-muted">Shown in Featured Work when published. Change the order in Projects → Reorder.</p>
          </div>
          <Switch
            checked={featured}
            disabled={pending}
            aria-label="Featured on the homepage"
            onCheckedChange={(value) => {
              setFeaturedState(value);
              startTransition(async () => {
                const r = await runAction(() => setFeatured(project.id, value));
                if (r.error) setFeaturedState(!value);
              });
            }}
          />
        </div>
        <div className="flex flex-col gap-4 border border-line bg-panel p-6">
          <p className="text-sm text-muted">
            {imageCount} photo{imageCount === 1 ? "" : "s"}
            {project.cover_image_id ? " · cover chosen" : " · cover not chosen yet"}
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Confirm
              title="Duplicate project?"
              description="A copy of the text and settings is made as a new draft. Photos are not copied."
              confirmLabel="Duplicate"
              tone="primary"
              onConfirm={() => runAction(() => duplicateProject(project.id))}
            >
              <Button variant="outline">
                <AdminIcon name="copy" /> Duplicate
              </Button>
            </Confirm>
            <Confirm
              title="Delete project?"
              description={`"${project.title}" and all ${imageCount} of its photos will be deleted for good. This can't be undone. (Archive it instead if you might want it back.)`}
              confirmLabel="Yes, delete for good"
              onConfirm={() => runAction(() => deleteProjects([project.id], "/admin/projects"))}
            >
              <Button variant="danger">
                <AdminIcon name="trash" /> Delete…
              </Button>
            </Confirm>
          </div>
        </div>
      </div>
    </div>
  );
}
