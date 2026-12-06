"use client";

import Image from "next/image";
import { useEffect, useId, useOptimistic, useRef, useState, useTransition } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  addProjectImage,
  deleteProjectImages,
  reorderProjectImages,
  replaceProjectImage,
  setCoverImage,
  updateImageDetails,
  type GalleryImage,
} from "@/actions/admin/gallery";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { Button } from "@/components/ui/button";
import { Confirm } from "@/components/ui/confirm";
import { Field, Input, Notice, Select, Textarea } from "@/components/ui/form";
import { BUCKETS } from "@/lib/env";
import { ACCEPTED_TYPES, prepareImage, safeFileName, uploadFile } from "@/lib/upload-client";
import { cn } from "@/lib/utils";

type Section = { key: string; title: string };
type Upload = { id: string; name: string; percent: number; state: "waiting" | "compressing" | "uploading" | "saving" | "done" | "error"; message?: string };

const PARALLEL_UPLOADS = 3;

function formatBytes(n: number | null) {
  if (!n) return "";
  return n > 1024 * 1024 ? `${(n / 1024 / 1024).toFixed(1)} MB` : `${Math.round(n / 1024)} KB`;
}

export function GalleryManager({
  projectId,
  images,
  coverId,
  sections,
  previewHref,
}: {
  projectId: string;
  images: GalleryImage[];
  coverId: string | null;
  sections: Section[];
  previewHref: string;
}) {
  const [ordered, setOrdered] = useOptimistic(images);
  const [, startTransition] = useTransition();
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [message, setMessage] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(images[0]?.id ?? null);
  const [selectMode, setSelectMode] = useState(false);
  const [checked, setChecked] = useState<Set<string>>(new Set());
  const [dragOver, setDragOver] = useState(false);
  const [uploadSection, setUploadSection] = useState(sections[0]?.key ?? "gallery");
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();

  const selected = ordered.find((i) => i.id === selectedId) ?? ordered[0] ?? null;
  const selectedIndex = selected ? ordered.findIndex((i) => i.id === selected.id) : -1;
  const sectionTitle = (key: string) => sections.find((s) => s.key === key)?.title ?? key;

  // Warn before leaving the page while photos are still uploading.
  const busy = uploads.some((u) => u.state !== "done" && u.state !== "error");
  useEffect(() => {
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const from = ordered.findIndex((i) => i.id === active.id);
    const to = ordered.findIndex((i) => i.id === over.id);
    const next = arrayMove(ordered, from, to);
    startTransition(async () => {
      setOrdered(next);
      const result = await reorderProjectImages(projectId, next.map((i) => i.id));
      setMessage(result.error ? { tone: "error", text: result.error } : { tone: "ok", text: "New photo order saved." });
    });
  }

  function update(id: string, patch: Partial<Upload>) {
    setUploads((list) => list.map((u) => (u.id === id ? { ...u, ...patch } : u)));
  }

  async function uploadOne(file: File, item: Upload, section: string) {
    try {
      update(item.id, { state: "compressing" });
      const prepared = await prepareImage(file);
      const path = `${projectId}/${safeFileName(file.name)}.${prepared.ext}`;
      update(item.id, { state: "uploading" });
      await uploadFile(BUCKETS.projects, path, prepared.blob, (percent) => update(item.id, { percent }));
      update(item.id, { state: "saving", percent: 100 });
      const result = await addProjectImage(projectId, {
        path,
        width: prepared.width,
        height: prepared.height,
        size: prepared.blob.size,
        mime: prepared.mime,
        section,
      });
      if (result.error) throw new Error(result.error);
      update(item.id, { state: "done" });
    } catch (e) {
      update(item.id, { state: "error", message: e instanceof Error ? e.message : "Upload failed." });
    }
  }

  async function addFiles(fileList: FileList | File[]) {
    const files = Array.from(fileList);
    if (!files.length) return;
    setMessage(null);
    const items: Upload[] = files.map((f) => ({ id: crypto.randomUUID(), name: f.name, percent: 0, state: "waiting" }));
    setUploads((list) => [...list.filter((u) => u.state !== "done"), ...items]);

    const queue = files.map((file, i) => ({ file, item: items[i] }));
    const section = uploadSection;
    const worker = async () => {
      for (let next = queue.shift(); next; next = queue.shift()) await uploadOne(next.file, next.item, section);
    };
    await Promise.all(Array.from({ length: Math.min(PARALLEL_UPLOADS, queue.length) }, worker));
  }

  function run(action: () => Promise<{ ok?: string; error?: string }>) {
    startTransition(async () => {
      const result = await action();
      setMessage(result.error ? { tone: "error", text: result.error } : result.ok ? { tone: "ok", text: result.ok } : null);
    });
  }

  const doneCount = uploads.filter((u) => u.state === "done").length;
  const activeUploads = uploads.filter((u) => u.state !== "done" || busy);

  return (
    <div className="flex flex-col gap-6">
      {/* Drop zone */}
      <div
        onDragOver={(e) => {
          if (e.dataTransfer.types.includes("Files")) {
            e.preventDefault();
            setDragOver(true);
          }
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          if (!e.dataTransfer.files.length) return;
          e.preventDefault();
          setDragOver(false);
          addFiles(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center justify-center gap-3 border border-dashed px-6 py-10 text-center transition-colors",
          dragOver ? "border-accent bg-[#1a0d0f]" : "border-[#3a3a3a] bg-bg",
        )}
      >
        <AdminIcon name="upload" className="size-8 text-accent" />
        <p className="text-[15px]">
          Drag and drop photos here or{" "}
          <label htmlFor={inputId} className="cursor-pointer text-accent underline underline-offset-4">
            choose photos from your computer
          </label>
        </p>
        <p className="text-[13px] text-faint">JPG, PNG, WEBP or AVIF · up to 10 MB each · select as many as you like. Large photos are resized automatically.</p>
        {sections.length > 1 ? (
          <div className="mt-2 flex items-center gap-3 text-sm">
            <label htmlFor={`${inputId}-section`} className="text-muted">
              Add new photos to
            </label>
            <Select id={`${inputId}-section`} value={uploadSection} onChange={(e) => setUploadSection(e.target.value)} className="h-9 w-auto">
              {sections.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.title}
                </option>
              ))}
            </Select>
          </div>
        ) : null}
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          multiple
          className="sr-only"
          onChange={(e) => {
            if (e.target.files) addFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </div>

      {/* Upload progress */}
      {activeUploads.length > 0 ? (
        <div className="border border-line bg-panel p-4" aria-live="polite">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span>{busy ? `Uploading ${uploads.length} photo${uploads.length === 1 ? "" : "s"}` : "Uploads finished"}</span>
            <span className="text-muted">
              {doneCount} of {uploads.length} done
            </span>
          </div>
          <ul className="flex max-h-64 flex-col gap-2.5 overflow-y-auto">
            {uploads.map((u) => (
              <li key={u.id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 text-[13px]">
                <span className="truncate">{u.name}</span>
                <span className={u.state === "error" ? "text-[#ff8a94]" : "text-muted"}>
                  {u.state === "waiting" && "Waiting"}
                  {u.state === "compressing" && "Optimising…"}
                  {u.state === "uploading" && `${u.percent}%`}
                  {u.state === "saving" && "Saving…"}
                  {u.state === "done" && "Done ✓"}
                  {u.state === "error" && "Failed"}
                </span>
                <span className="col-span-2 h-1 bg-[#1f1f1f]">
                  <span
                    className={cn("block h-full transition-[width]", u.state === "error" ? "bg-[#5a1a20]" : "bg-accent")}
                    style={{ width: `${u.state === "done" || u.state === "saving" ? 100 : u.percent}%` }}
                  />
                </span>
                {u.message ? <span className="col-span-2 text-[#ff8a94]">{u.message}</span> : null}
              </li>
            ))}
          </ul>
          {!busy ? (
            <Button variant="ghost" size="sm" className="mt-3" onClick={() => setUploads([])}>
              Clear list
            </Button>
          ) : null}
        </div>
      ) : null}

      {message ? <Notice tone={message.tone}>{message.text}</Notice> : null}

      {/* Photo grid */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.14em] text-muted uppercase">Photos in this project · {ordered.length}</p>
          {ordered.length > 1 ? <p className="mt-1 text-[13px] text-faint">Drag photos to change their order. Click a photo to edit its caption or make it the cover.</p> : null}
        </div>
        {ordered.length ? (
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="ghost" size="sm">
              <a href={previewHref} target="_blank" rel="noreferrer">
                <AdminIcon name="eye" /> Preview gallery
              </a>
            </Button>
            <Button
              variant={selectMode ? "outline" : "ghost"}
              size="sm"
              onClick={() => {
                setSelectMode(!selectMode);
                setChecked(new Set());
              }}
            >
              {selectMode ? "Cancel selection" : "Select several"}
            </Button>
            {selectMode ? (
              <Confirm
                title="Delete photos?"
                description={`${checked.size} photo${checked.size === 1 ? "" : "s"} will be deleted for good, from the website and from storage. This can't be undone.`}
                confirmLabel="Yes, delete"
                onConfirm={async () => {
                  const result = await deleteProjectImages(projectId, [...checked]);
                  setMessage(result.error ? { tone: "error", text: result.error } : { tone: "ok", text: result.ok ?? "" });
                  if (!result.error) {
                    setChecked(new Set());
                    setSelectMode(false);
                  }
                }}
              >
                <Button variant="danger" size="sm" disabled={!checked.size}>
                  <AdminIcon name="trash" /> Delete selected ({checked.size})
                </Button>
              </Confirm>
            ) : null}
          </div>
        ) : null}
      </div>

      {ordered.length === 0 ? (
        <p className="border border-line bg-panel px-5 py-8 text-center text-muted">No photos yet. Add some above. The first photo becomes the cover.</p>
      ) : (
        <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
            <SortableContext items={ordered.map((i) => i.id)} strategy={rectSortingStrategy}>
              <ul className="grid grid-cols-2 content-start gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {ordered.map((img, i) => (
                  <SortablePhoto
                    key={img.id}
                    image={img}
                    position={i + 1}
                    isCover={img.id === coverId}
                    isSelected={!selectMode && img.id === selected?.id}
                    selectMode={selectMode}
                    checked={checked.has(img.id)}
                    sectionLabel={sections.length > 1 ? sectionTitle(img.section) : null}
                    onClick={() => {
                      if (selectMode) {
                        const next = new Set(checked);
                        if (next.has(img.id)) next.delete(img.id);
                        else next.add(img.id);
                        setChecked(next);
                      } else setSelectedId(img.id);
                    }}
                  />
                ))}
              </ul>
            </SortableContext>
          </DndContext>

          {selected && !selectMode ? (
            <PhotoDetails
              key={selected.id + selected.storage_path}
              image={selected}
              position={selectedIndex + 1}
              total={ordered.length}
              isCover={selected.id === coverId}
              sections={sections}
              projectId={projectId}
              onMessage={setMessage}
              onRun={run}
              onPrev={() => setSelectedId(ordered.at(selectedIndex - 1)?.id ?? null)}
              onNext={() => setSelectedId(ordered[(selectedIndex + 1) % ordered.length]?.id ?? null)}
            />
          ) : null}
        </div>
      )}
    </div>
  );
}

function SortablePhoto({
  image,
  position,
  isCover,
  isSelected,
  selectMode,
  checked,
  sectionLabel,
  onClick,
}: {
  image: GalleryImage;
  position: number;
  isCover: boolean;
  isSelected: boolean;
  selectMode: boolean;
  checked: boolean;
  sectionLabel: string | null;
  onClick: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: image.id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("relative", isDragging && "z-10 opacity-80")}
    >
      <button
        type="button"
        onClick={onClick}
        aria-pressed={selectMode ? checked : isSelected}
        aria-label={`Photo ${position}${image.caption ? `: ${image.caption}` : ""}${isCover ? " (cover)" : ""}`}
        className={cn(
          "group relative block aspect-[4/3] w-full overflow-hidden border bg-[#161616]",
          isSelected || checked ? "border-accent ring-1 ring-accent" : "border-line hover:border-[#3a3a3a]",
        )}
      >
        <Image src={image.url} alt={image.alt_text ?? ""} fill sizes="(min-width: 1024px) 220px, 45vw" className="object-cover" />
        {isCover ? <span className="absolute top-2 left-2 bg-accent px-1.5 py-0.5 text-[10px] tracking-[0.1em] text-white">COVER</span> : null}
        <span className="absolute right-2 bottom-2 bg-black/70 px-1.5 py-0.5 text-[11px] text-ink-soft">#{position}</span>
        {sectionLabel ? <span className="absolute bottom-2 left-2 max-w-[70%] truncate bg-black/70 px-1.5 py-0.5 text-[11px] text-ink-soft">{sectionLabel}</span> : null}
        {selectMode ? (
          <span className={cn("absolute top-2 right-2 flex size-6 items-center justify-center border", checked ? "border-accent bg-accent" : "border-white/60 bg-black/50")}>
            {checked ? <AdminIcon name="check" className="size-4 text-white" /> : null}
          </span>
        ) : null}
      </button>
      {!selectMode ? (
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label={`Drag to reorder photo ${position}`}
          className="absolute top-2 right-2 flex size-8 cursor-grab touch-none items-center justify-center bg-black/70 text-ink active:cursor-grabbing"
        >
          <AdminIcon name="drag" className="size-5" strokeWidth={3} />
        </button>
      ) : null}
    </li>
  );
}

function PhotoDetails({
  image,
  position,
  total,
  isCover,
  sections,
  projectId,
  onMessage,
  onRun,
  onPrev,
  onNext,
}: {
  image: GalleryImage;
  position: number;
  total: number;
  isCover: boolean;
  sections: Section[];
  projectId: string;
  onMessage: (m: { tone: "ok" | "error"; text: string } | null) => void;
  onRun: (action: () => Promise<{ ok?: string; error?: string }>) => void;
  onPrev: () => void;
  onNext: () => void;
}) {
  const [caption, setCaption] = useState(image.caption ?? "");
  const [alt, setAlt] = useState(image.alt_text ?? "");
  const [section, setSection] = useState(image.section);
  const [replacing, setReplacing] = useState<number | null>(null);
  const [saving, startSaving] = useTransition();
  const replaceRef = useRef<HTMLInputElement>(null);
  const dirty = caption !== (image.caption ?? "") || alt !== (image.alt_text ?? "") || section !== image.section;
  const fileName = image.storage_path.split("/").pop();

  async function replace(file: File) {
    onMessage(null);
    try {
      setReplacing(0);
      const prepared = await prepareImage(file);
      const path = `${projectId}/${safeFileName(file.name)}.${prepared.ext}`;
      await uploadFile(BUCKETS.projects, path, prepared.blob, setReplacing);
      const result = await replaceProjectImage(projectId, image.id, {
        path,
        width: prepared.width,
        height: prepared.height,
        size: prepared.blob.size,
        mime: prepared.mime,
      });
      onMessage(result.error ? { tone: "error", text: result.error } : { tone: "ok", text: result.ok ?? "" });
    } catch (e) {
      onMessage({ tone: "error", text: e instanceof Error ? e.message : "Couldn't replace the photo." });
    } finally {
      setReplacing(null);
    }
  }

  return (
    <aside className="flex flex-col gap-4 self-start border border-line bg-panel p-5 xl:sticky xl:top-6">
      <div className="flex items-center justify-between text-xs tracking-[0.14em] text-muted">
        <span>
          PHOTO {position} OF {total}
        </span>
        <span className="truncate pl-3 tracking-normal text-faint" title={fileName}>
          {formatBytes(image.size_bytes)}
          {image.width && image.height ? ` · ${image.width}×${image.height}` : ""}
        </span>
      </div>
      <a href={image.url} target="_blank" rel="noreferrer" className="relative block aspect-[4/3] overflow-hidden bg-[#161616]" title="Open full size">
        <Image src={image.url} alt={image.alt_text ?? ""} fill sizes="340px" className="object-contain" />
      </a>

      {isCover ? (
        <p className="flex items-center gap-2 text-sm text-ink-soft">
          <span className="size-2 rounded-full bg-accent" /> This is the project&apos;s cover photo
        </p>
      ) : (
        <Button variant="outline" onClick={() => onRun(() => setCoverImage(projectId, image.id))}>
          <AdminIcon name="star" /> Set as cover photo
        </Button>
      )}

      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          startSaving(async () => {
            const result = await updateImageDetails(image.id, { caption, alt_text: alt, section });
            onMessage(result.error ? { tone: "error", text: result.error } : { tone: "ok", text: result.ok ?? "" });
          });
        }}
      >
        <Field label="Caption shown under the photo" htmlFor="photo-caption" aside={<span className="text-xs text-faint">{caption.length}/300</span>}>
          <Textarea id="photo-caption" value={caption} maxLength={300} onChange={(e) => setCaption(e.target.value)} className="min-h-20" />
        </Field>
        <Field label="Alt text" htmlFor="photo-alt" hint="Describes the photo for screen readers and Google.">
          <Input id="photo-alt" value={alt} maxLength={300} onChange={(e) => setAlt(e.target.value)} />
        </Field>
        {sections.length > 1 ? (
          <Field label="Shown in" htmlFor="photo-section">
            <Select id="photo-section" value={section} onChange={(e) => setSection(e.target.value)}>
              {sections.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.title}
                </option>
              ))}
              {!sections.some((s) => s.key === section) ? <option value={section}>{section}</option> : null}
            </Select>
          </Field>
        ) : null}
        <Button type="submit" variant="primary" disabled={!dirty || saving}>
          {saving ? "Saving…" : dirty ? "Save photo details" : "Details saved"}
        </Button>
      </form>

      <div className="flex gap-2 border-t border-line pt-4">
        <Button variant="outline" size="sm" className="flex-1" disabled={replacing !== null} onClick={() => replaceRef.current?.click()}>
          <AdminIcon name="replace" /> {replacing !== null ? `Replacing… ${replacing}%` : "Replace photo"}
        </Button>
        <input
          ref={replaceRef}
          type="file"
          accept={ACCEPTED_TYPES.join(",")}
          className="sr-only"
          tabIndex={-1}
          aria-hidden
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) replace(file);
            e.target.value = "";
          }}
        />
        <Confirm
          title="Delete photo?"
          description="This photo will be deleted for good, from the website and from storage. This can't be undone."
          confirmLabel="Yes, delete"
          onConfirm={async () => {
            const result = await deleteProjectImages(projectId, [image.id]);
            onMessage(result.error ? { tone: "error", text: result.error } : { tone: "ok", text: result.ok ?? "" });
          }}
        >
          <Button variant="danger" size="sm" className="flex-1">
            <AdminIcon name="trash" /> Delete…
          </Button>
        </Confirm>
      </div>

      {total > 1 ? (
        <div className="flex justify-between text-sm">
          <button type="button" onClick={onPrev} className="text-muted hover:text-ink">
            ← Previous photo
          </button>
          <button type="button" onClick={onNext} className="text-muted hover:text-ink">
            Next photo →
          </button>
        </div>
      ) : null}
    </aside>
  );
}
