"use client";

import Image from "next/image";
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Close } from "@/components/site/Icons";
import type { ProjectImage } from "@/lib/types";
import { pad2 } from "@/lib/utils";

type Ctx = { open: (index: number) => void };
const LightboxContext = createContext<Ctx>({ open: () => {} });

/**
 * Full-screen photo viewer for a project.
 * Arrow keys / buttons move between photos, Escape closes, and on phones you can swipe.
 */
export function LightboxProvider({ images, title, children }: { images: ProjectImage[]; title: string; children: ReactNode }) {
  const [index, setIndex] = useState<number | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);
  const total = images.length;

  const open = useCallback((i: number) => {
    lastFocus.current = document.activeElement as HTMLElement;
    setIndex(i);
  }, []);
  const close = useCallback(() => {
    setIndex(null);
    lastFocus.current?.focus();
  }, []);
  const go = useCallback((step: number) => setIndex((i) => (i === null ? i : (i + step + total) % total)), [total]);

  useEffect(() => {
    if (index === null) return;
    closeRef.current?.focus();
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [index, close, go]);

  const current = index === null ? null : images.at(index);

  return (
    <LightboxContext.Provider value={{ open }}>
      {children}
      {current && index !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Photo viewer"
          className="fixed inset-0 z-[70] flex flex-col gap-3 bg-[rgba(5,5,5,0.97)] p-4 md:gap-4 md:px-8 md:py-6"
          onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touchX.current === null) return;
            const dx = e.changedTouches[0].clientX - touchX.current;
            if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
            touchX.current = null;
          }}
        >
          <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.14em] text-muted">
            <span className="truncate">{title}</span>
            <span className="text-ink" aria-live="polite">
              {pad2(index + 1)} / {pad2(total)}
            </span>
            <button ref={closeRef} type="button" onClick={close} aria-label="Close viewer" className="flex size-12 shrink-0 items-center justify-center border border-[#3a3a3a] text-ink hover:border-accent">
              <Close />
            </button>
          </div>
          <div className="flex min-h-0 flex-1 items-center gap-3 md:gap-5">
            {total > 1 && (
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="hidden size-14 shrink-0 items-center justify-center border border-[#3a3a3a] text-ink hover:border-accent md:flex">
                <ArrowLeft />
              </button>
            )}
            <div className="relative h-full min-h-[200px] flex-1">
              <Image key={current.id} src={current.url} alt={current.alt_text || current.caption || title} fill sizes="100vw" className="object-contain" />
            </div>
            {total > 1 && (
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className="hidden size-14 shrink-0 items-center justify-center border border-[#3a3a3a] text-ink hover:border-accent md:flex">
                <ArrowRight />
              </button>
            )}
          </div>
          <div className="flex items-center justify-between gap-4 md:justify-center">
            {total > 1 && (
              <button type="button" onClick={() => go(-1)} aria-label="Previous photo" className="flex size-12 items-center justify-center border border-[#3a3a3a] text-ink md:hidden">
                <ArrowLeft />
              </button>
            )}
            <p className="min-h-5 text-center text-sm text-ink-soft">{current.caption}</p>
            {total > 1 && (
              <button type="button" onClick={() => go(1)} aria-label="Next photo" className="flex size-12 items-center justify-center border border-[#3a3a3a] text-ink md:hidden">
                <ArrowRight />
              </button>
            )}
          </div>
        </div>
      )}
    </LightboxContext.Provider>
  );
}

/** Wraps a photo so clicking it opens the viewer at that photo. */
export function LightboxButton({ index, label, children, className }: { index: number; label: string; children: ReactNode; className?: string }) {
  const { open } = useContext(LightboxContext);
  return (
    <button type="button" onClick={() => open(index)} aria-label={label} className={`group block w-full cursor-zoom-in overflow-hidden text-left ${className ?? ""}`}>
      {children}
    </button>
  );
}
