"use client";

import Image from "next/image";
import { createContext, useContext, useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { AdminIcon } from "@/components/admin/AdminIcons";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/ui/form";
import { BUCKETS } from "@/lib/env";
import { prepareImage, safeFileName, uploadFile } from "@/lib/upload-client";
import type { ActionResult } from "@/lib/admin-types";
import { cn } from "@/lib/utils";

const DirtyContext = createContext<() => void>(() => {});
const ErrorsContext = createContext<Record<string, string>>({});

/** Field errors from the last save, for the form this is inside. */
export function useFieldError(name: string) {
  return useContext(ErrorsContext)[name];
}

/**
 * A form that saves with a server action without a page reload, keeps what you typed if
 * something is wrong, shows "Saved" / errors, and warns before leaving with unsaved changes.
 */
export function SaveForm({
  action,
  children,
  submitLabel = "Save changes",
  className,
  stickyBar = true,
  extraButtons,
  resetOnSuccess = false,
}: {
  action: (formData: FormData) => Promise<ActionResult>;
  children: ReactNode;
  submitLabel?: string;
  className?: string;
  stickyBar?: boolean;
  extraButtons?: ReactNode;
  resetOnSuccess?: boolean;
}) {
  const [dirty, setDirty] = useState(false);
  const [result, setResult] = useState<ActionResult | null>(null);
  const [pending, startTransition] = useTransition();
  const [formKey, setFormKey] = useState(0);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <DirtyContext value={() => setDirty(true)}>
      <ErrorsContext value={result?.fieldErrors ?? {}}>
        <form
          key={formKey}
          noValidate
          className={cn("flex flex-col gap-6", className)}
          onChange={() => setDirty(true)}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            startTransition(async () => {
              const r = await action(data);
              setResult(r);
              if (!r.error) {
                setDirty(false);
                if (resetOnSuccess) setFormKey((k) => k + 1);
              }
            });
          }}
        >
          {children}
          {result?.error ? <Notice tone="error">{result.error}</Notice> : null}
          <div
            className={cn(
              "flex flex-wrap items-center justify-end gap-3",
              stickyBar && "sticky bottom-0 z-10 -mx-5 border-t border-line bg-panel/95 px-5 py-4 backdrop-blur md:-mx-6 md:px-6",
            )}
          >
            <span className={cn("mr-auto text-[13px]", result?.ok && !dirty ? "text-[#6fdc9d]" : "text-faint")} aria-live="polite">
              {pending ? "Saving…" : dirty ? "Unsaved changes" : result?.ok ?? ""}
            </span>
            {extraButtons}
            <Button type="submit" variant="primary" disabled={pending}>
              {pending ? "Saving…" : submitLabel}
            </Button>
          </div>
        </form>
      </ErrorsContext>
    </DirtyContext>
  );
}

/**
 * Upload / replace / remove one picture (hero photo, portrait, favicon…).
 * The picture is uploaded straight away; it's linked to the page when you press Save.
 */
export function ImageUpload({
  name,
  folder,
  initialPath,
  initialUrl,
  label,
  hint,
  crop,
  keepPng,
  accept = "image/jpeg,image/png,image/webp,image/avif",
  aspect = "aspect-[4/3]",
  maxSide = 2400,
}: {
  name: string;
  folder: string;
  initialPath: string | null;
  initialUrl: string | null;
  label: string;
  hint?: string;
  crop?: { width: number; height: number };
  keepPng?: boolean;
  accept?: string;
  aspect?: string;
  maxSide?: number;
}) {
  const markDirty = useContext(DirtyContext);
  const [path, setPath] = useState(initialPath);
  const [url, setUrl] = useState(initialUrl);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<HTMLInputElement>(null);

  async function upload(file: File) {
    setError(null);
    try {
      setProgress(0);
      const isIcon = file.type === "image/x-icon" || file.type === "image/vnd.microsoft.icon";
      const prepared = isIcon
        ? { blob: new Blob([file], { type: "image/x-icon" }), ext: "ico" }
        : await prepareImage(file, { crop, keepPng, maxSide });
      const newPath = `${folder}/${safeFileName(file.name)}.${prepared.ext}`;
      await uploadFile(BUCKETS.site, newPath, prepared.blob, setProgress);
      setPath(newPath);
      setUrl(URL.createObjectURL(prepared.blob));
      markDirty();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-[13px] font-medium text-ink-soft">{label}</span>
      <input type="hidden" name={name} value={path ?? ""} />
      <div className={cn("relative w-full max-w-sm overflow-hidden border border-line bg-[#161616]", aspect)}>
        {url ? (
          <Image src={url} alt="" fill sizes="384px" className="object-cover" unoptimized={url.startsWith("blob:")} />
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-sm text-faint">
            <AdminIcon name="image" className="size-7" /> No picture yet
          </span>
        )}
        {progress !== null ? (
          <span className="absolute inset-x-0 bottom-0 h-1.5 bg-black/60">
            <span className="block h-full bg-accent transition-[width]" style={{ width: `${progress}%` }} />
          </span>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2">
        <Button type="button" size="sm" disabled={progress !== null} onClick={() => ref.current?.click()}>
          <AdminIcon name="upload" /> {progress !== null ? `Uploading… ${progress}%` : url ? "Replace" : "Upload"}
        </Button>
        {url ? (
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setPath(null);
              setUrl(null);
              markDirty();
            }}
          >
            Remove
          </Button>
        ) : null}
      </div>
      <input
        ref={ref}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        aria-label={label}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) upload(file);
          e.target.value = "";
        }}
      />
      {error ? <p className="text-[13px] text-[#ff8a94]">{error}</p> : hint ? <p className="text-[13px] text-faint">{hint}</p> : null}
    </div>
  );
}

export function useMarkDirty() {
  return useContext(DirtyContext);
}

/** A labelled field that shows its error from the last save. */
export function FormField({
  name,
  htmlFor,
  label,
  hint,
  required,
  className,
  children,
}: {
  name: string;
  htmlFor?: string;
  label: string;
  hint?: ReactNode;
  required?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const error = useFieldError(name);
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <label htmlFor={htmlFor ?? name} className="text-[13px] font-medium text-ink-soft">
        {label}
        {required ? <span className="text-accent"> *</span> : null}
      </label>
      {children}
      {error ? (
        <p className="text-[13px] text-[#ff8a94]" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="text-[13px] text-faint">{hint}</p>
      ) : null}
    </div>
  );
}
