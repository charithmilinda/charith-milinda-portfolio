"use client";

import Image from "next/image";
import { useState } from "react";
import { LabeledSection } from "@/components/site/Section";
import { ArrowLeft, ArrowRight, Quote } from "@/components/site/Icons";
import type { Testimonial } from "@/lib/types";

const PER_PAGE = 3;

/** Shown only when at least one genuine testimonial has been switched on in the admin panel. */
export function Testimonials({ items }: { items: Testimonial[] }) {
  const [page, setPage] = useState(0);
  if (items.length === 0) return null;
  const pages = Math.ceil(items.length / PER_PAGE);
  const visible = items.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  return (
    <LabeledSection label="Kind Words" ariaLabel="Testimonials">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-stretch">
        <div aria-live="polite" className="grid flex-1 grid-cols-1 md:grid-cols-3">
          {visible.map((t) => (
            <figure key={t.id} className="flex flex-col gap-5 border-t border-line py-6 md:border-l md:border-t-0 md:px-8 md:py-0">
              <Quote className="text-accent" />
              <blockquote className="text-[15px] leading-[1.65] text-ink-soft">{t.testimonial}</blockquote>
              <figcaption className="mt-auto flex items-center gap-3 text-[11px] uppercase leading-normal tracking-[0.08em]">
                {t.profile_image_url && (
                  <Image src={t.profile_image_url} alt="" width={40} height={40} className="size-10 rounded-full object-cover grayscale" />
                )}
                <span>
                  <strong className="font-semibold">{t.person_name}</strong>
                  {(t.job_title || t.company) && (
                    <>
                      <br />
                      <span className="text-muted">{[t.job_title, t.company].filter(Boolean).join(", ")}</span>
                    </>
                  )}
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        {pages > 1 && (
          <div className="flex items-center gap-2 lg:pl-6">
            <button type="button" aria-label="Previous testimonials" onClick={() => setPage((page - 1 + pages) % pages)} className="flex size-14 items-center justify-center border border-[#3a3a3a] text-ink transition-colors hover:border-accent">
              <ArrowLeft />
            </button>
            <button type="button" aria-label="Next testimonials" onClick={() => setPage((page + 1) % pages)} className="flex size-14 items-center justify-center border border-[#3a3a3a] text-ink transition-colors hover:border-accent">
              <ArrowRight />
            </button>
          </div>
        )}
      </div>
    </LabeledSection>
  );
}
