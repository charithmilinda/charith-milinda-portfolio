"use client";

import { useState, useTransition } from "react";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { FormField, ImageUpload, SaveForm } from "@/components/admin/forms";
import { SortableList } from "@/components/admin/SortableList";
import { ServiceIcon, SERVICE_ICON_NAMES } from "@/components/site/Icons";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Badge, Input, Notice, Select, Textarea } from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import type { ActionResult } from "@/lib/admin-types";
import { cn } from "@/lib/utils";

export type FieldConfig = {
  name: string;
  label: string;
  type: "text" | "textarea" | "switch" | "image" | "icon";
  max?: number;
  hint?: string;
  required?: boolean;
  placeholder?: string;
  folder?: string;
  wide?: boolean;
};

export type CollectionItem = { id: string } & Record<string, string | number | boolean | null>;

/**
 * Edits a simple list (categories, services, statistics, testimonials):
 * add, edit, show/hide, delete (with confirmation) and drag to reorder.
 */
export function CollectionEditor({
  items,
  fields,
  titleField,
  subtitleField,
  activeField = "is_active",
  activeLabels = ["Visible", "Hidden"],
  noun,
  emptyText,
  deleteText,
  newDefaults = {},
  onSave,
  onDelete,
  onReorder,
}: {
  items: CollectionItem[];
  fields: FieldConfig[];
  titleField: string;
  subtitleField?: string;
  activeField?: string;
  activeLabels?: [string, string];
  noun: string;
  emptyText: string;
  /** Shown in the delete pop-up. {title} is replaced with the item's name. */
  deleteText: string;
  newDefaults?: Record<string, string | boolean | null>;
  onSave: (id: string | null, formData: FormData) => Promise<ActionResult>;
  onDelete: (id: string) => Promise<ActionResult>;
  onReorder: (ids: string[]) => Promise<ActionResult>;
}) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [reordering, setReordering] = useState(false);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  // Re-create the "add" form after each successful add.
  const [addKey, setAddKey] = useState(0);

  if (reordering) {
    return (
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-muted">Drag the handles to change the order, then press Save order.</p>
          <Button variant="ghost" onClick={() => setReordering(false)}>
            Done
          </Button>
        </div>
        <SortableList
          items={items}
          emptyText={emptyText}
          onSave={onReorder}
          render={(item) => <span className="font-medium">{String(item[titleField] ?? "")}</span>}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap gap-2.5">
        <Button
          variant="primary"
          onClick={() => {
            setAdding(true);
            setOpenId(null);
          }}
          disabled={adding}
        >
          <AdminIcon name="plus" /> Add {noun}
        </Button>
        {items.length > 1 ? (
          <Button variant="outline" onClick={() => setReordering(true)}>
            <AdminIcon name="drag" /> Reorder
          </Button>
        ) : null}
      </div>

      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

      {adding ? (
        <div className="border border-accent bg-panel p-5 md:p-6">
          <p className="mb-5 text-xs tracking-[0.14em] text-muted uppercase">New {noun}</p>
          <ItemForm
            key={addKey}
            fields={fields}
            item={{ id: "", ...newDefaults }}
            activeField={activeField}
            activeLabels={activeLabels}
            submitLabel={`Add ${noun}`}
            onCancel={() => setAdding(false)}
            action={async (fd) => {
              const r = await onSave(null, fd);
              if (!r.error) {
                setAdding(false);
                setAddKey((k) => k + 1);
                setMessage({ tone: "ok", text: `${noun[0].toUpperCase()}${noun.slice(1)} added.` });
              }
              return r;
            }}
          />
        </div>
      ) : null}

      {items.length === 0 && !adding ? <p className="border border-line bg-panel px-5 py-10 text-center text-muted">{emptyText}</p> : null}

      <ul className="flex flex-col gap-2">
        {items.map((item) => {
          const open = openId === item.id;
          const active = item[activeField] !== false;
          return (
            <li key={item.id} className={cn("border bg-panel", open ? "border-[#3a3a3a]" : "border-line")}>
              <div className="flex items-center gap-3 px-4 py-3">
                {fields.some((f) => f.type === "icon") ? <ServiceIcon name={item.icon as string} className="size-6 text-accent" /> : null}
                <button type="button" onClick={() => setOpenId(open ? null : item.id)} className="min-w-0 flex-1 text-left" aria-expanded={open}>
                  <span className="block truncate font-medium">{String(item[titleField] ?? "")}</span>
                  {subtitleField && item[subtitleField] ? <span className="block truncate text-[13px] text-muted">{String(item[subtitleField])}</span> : null}
                </button>
                <Badge tone={active ? "published" : "archived"}>{active ? activeLabels[0] : activeLabels[1]}</Badge>
                <Button variant="ghost" size="sm" onClick={() => setOpenId(open ? null : item.id)}>
                  <AdminIcon name="edit" /> {open ? "Close" : "Edit"}
                </Button>
                <Confirm
                  title={`Delete ${noun}?`}
                  description={deleteText.replace("{title}", String(item[titleField] ?? ""))}
                  confirmLabel="Yes, delete"
                  onConfirm={async () => {
                    const r = await onDelete(item.id);
                    setMessage(r.error ? { tone: "error", text: r.error } : { tone: "ok", text: `${noun[0].toUpperCase()}${noun.slice(1)} deleted.` });
                  }}
                >
                  <button type="button" aria-label={`Delete ${String(item[titleField])}`} className="flex size-9 items-center justify-center text-muted hover:text-accent">
                    <AdminIcon name="trash" />
                  </button>
                </Confirm>
              </div>
              {open ? (
                <div className="border-t border-line px-5 pt-5 md:px-6">
                  <ItemForm fields={fields} item={item} activeField={activeField} activeLabels={activeLabels} action={(fd) => onSave(item.id, fd)} />
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ItemForm({
  fields,
  item,
  action,
  activeField,
  activeLabels,
  submitLabel = "Save changes",
  onCancel,
}: {
  fields: FieldConfig[];
  item: Record<string, string | number | boolean | null>;
  action: (fd: FormData) => Promise<ActionResult>;
  activeField: string;
  activeLabels: [string, string];
  submitLabel?: string;
  onCancel?: () => void;
}) {
  return (
    <SaveForm
      action={action}
      submitLabel={submitLabel}
      stickyBar={false}
      className="pb-5"
      extraButtons={
        onCancel ? (
          <Button type="button" variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
        ) : null
      }
    >
      <div className="grid gap-5 md:grid-cols-2">
        {fields.map((f) => (
          <FieldInput key={f.name} field={f} item={item} activeField={activeField} activeLabels={activeLabels} />
        ))}
      </div>
    </SaveForm>
  );
}

function FieldInput({
  field: f,
  item,
  activeField,
  activeLabels,
}: {
  field: FieldConfig;
  item: Record<string, string | number | boolean | null>;
  activeField: string;
  activeLabels: [string, string];
}) {
  const value = item[f.name];
  const [checked, setChecked] = useState(value !== false);
  const [icon, setIcon] = useState(typeof value === "string" ? value : SERVICE_ICON_NAMES[0]);
  const [, startTransition] = useTransition();
  const id = `${f.name}-${item.id || "new"}`;
  const wide = f.wide || f.type === "textarea" ? "md:col-span-2" : "";

  if (f.type === "switch") {
    return (
      <div className={cn("flex items-center gap-3", wide)}>
        <input type="hidden" name={f.name} value={checked ? "true" : "false"} />
        <Switch id={id} checked={checked} onCheckedChange={(v) => startTransition(() => setChecked(v))} />
        <label htmlFor={id} className="text-sm">
          {f.name === activeField ? (checked ? `${activeLabels[0]} on the website` : `${activeLabels[1]} from the website`) : f.label}
        </label>
        {f.hint ? <span className="text-[13px] text-faint">{f.hint}</span> : null}
      </div>
    );
  }
  if (f.type === "image") {
    return (
      <div className={wide}>
        <ImageUpload
          name={f.name}
          folder={f.folder ?? "images"}
          initialPath={(value as string) || null}
          initialUrl={(item[`${f.name}_url`] as string) || null}
          label={f.label}
          hint={f.hint}
          aspect="aspect-square max-w-40"
          crop={{ width: 400, height: 400 }}
        />
      </div>
    );
  }
  if (f.type === "icon") {
    return (
      <FormField name={f.name} htmlFor={id} label={f.label} hint={f.hint} className={wide}>
        <div className="flex items-center gap-3">
          <ServiceIcon name={icon} className="size-8 shrink-0 text-accent" />
          <Select id={id} name={f.name} value={icon} onChange={(e) => setIcon(e.target.value)}>
            {SERVICE_ICON_NAMES.map((n) => (
              <option key={n} value={n}>
                {n.replace(/-/g, " ")}
              </option>
            ))}
          </Select>
        </div>
      </FormField>
    );
  }
  return (
    <FormField name={f.name} htmlFor={id} label={f.label} hint={f.hint} required={f.required} className={wide}>
      {f.type === "textarea" ? (
        <Textarea id={id} name={f.name} defaultValue={(value as string) ?? ""} maxLength={f.max} placeholder={f.placeholder} />
      ) : (
        <Input id={id} name={f.name} defaultValue={(value as string) ?? ""} maxLength={f.max} placeholder={f.placeholder} />
      )}
    </FormField>
  );
}
