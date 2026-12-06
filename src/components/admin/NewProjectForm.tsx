"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { createProject } from "@/actions/admin/projects";
import { Button } from "@/components/ui/button";
import { Card, Field, Input, Notice, Select } from "@/components/ui/form";
import { TEMPLATE_INFO } from "@/lib/templates";
import type { TemplateKey } from "@/lib/types";
import type { ActionResult } from "@/lib/admin-types";

const SUGGESTED: Record<string, TemplateKey> = {
  "exhibition-stands": "exhibition-stand",
  "event-fabrication": "event-fabrication",
  "event-production": "event-fabrication",
  "interior-fit-outs": "interior-fit-out",
  "engineering-projects": "engineering",
  "software-digital-solutions": "software-digital",
};

export function NewProjectForm({ categories }: { categories: { id: string; name: string; slug?: string }[] }) {
  const [state, action, pending] = useActionState<ActionResult, FormData>(createProject, {});
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [template, setTemplate] = useState<TemplateKey>("exhibition-stand");
  const errors = state.fieldErrors ?? {};

  return (
    <Card className="max-w-2xl">
      <form
        action={(fd) => {
          fd.set("title", title);
          fd.set("category_id", category);
          fd.set("template_type", template);
          return action(fd);
        }}
        className="flex flex-col gap-6"
        noValidate
      >
        {state.error ? <Notice tone="error">{state.error}</Notice> : null}
        <Field label="Project title" htmlFor="title" required error={errors.title}>
          <Input id="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} autoFocus />
        </Field>
        <Field label="Category" htmlFor="category_id" required error={errors.category_id}>
          <Select
            id="category_id"
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              const slug = categories.find((c) => c.id === e.target.value)?.slug;
              if (slug && SUGGESTED[slug]) setTemplate(SUGGESTED[slug]);
            }}
          >
            <option value="">Choose a category…</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Page template" htmlFor="template_type" hint={TEMPLATE_INFO[template].description}>
          <Select id="template_type" value={template} onChange={(e) => setTemplate(e.target.value as TemplateKey)}>
            {(Object.keys(TEMPLATE_INFO) as TemplateKey[]).map((key) => (
              <option key={key} value={key}>
                {TEMPLATE_INFO[key].name}
              </option>
            ))}
          </Select>
        </Field>
        <p className="text-sm text-muted">The project is saved as a draft. Nothing appears on your website until you publish it.</p>
        <div className="flex gap-3">
          <Button type="submit" variant="primary" disabled={pending}>
            {pending ? "Creating…" : "Create draft"}
          </Button>
          <Link href="/admin/projects" className="inline-flex items-center px-3 text-sm text-muted hover:text-ink">
            Cancel
          </Link>
        </div>
      </form>
    </Card>
  );
}
