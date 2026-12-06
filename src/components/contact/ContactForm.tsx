"use client";

import { useActionState, useEffect, useRef } from "react";
import { submitInquiry } from "@/actions/contact";
import type { ContactField, ContactState } from "@/lib/contact-schema";
import { ArrowRight } from "@/components/site/Icons";
import { cn } from "@/lib/utils";

const initial: ContactState = { status: "idle", message: "" };

function Field({
  name,
  label,
  required,
  type = "text",
  placeholder,
  autoComplete,
  state,
  textarea,
  className,
}: {
  name: ContactField;
  label: string;
  required?: boolean;
  type?: string;
  placeholder?: string;
  autoComplete?: string;
  state: ContactState;
  textarea?: boolean;
  className?: string;
}) {
  const error = state.fieldErrors?.[name];
  const id = `contact-${name}`;
  const common = {
    id,
    name,
    required,
    placeholder,
    autoComplete,
    defaultValue: state.status === "success" ? "" : state.values?.[name],
    "aria-invalid": Boolean(error) || undefined,
    "aria-describedby": error ? `${id}-error` : undefined,
    className: cn(
      "w-full border-0 border-b bg-transparent py-2.5 text-[15px] text-ink outline-none transition-colors placeholder:text-[#6f6f6f] focus:border-accent",
      error ? "border-accent" : "border-[#333]",
    ),
  };
  return (
    <div className={className}>
      <label htmlFor={id} className="text-[11px] uppercase tracking-[0.12em] text-muted">
        {label}
        {required && <span aria-hidden> *</span>}
      </label>
      {textarea ? <textarea rows={4} maxLength={5000} {...common} /> : <input type={type} {...common} />}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-[#ff8a94]">
          {error}
        </p>
      )}
    </div>
  );
}

export function ContactForm({ className }: { className?: string }) {
  const [state, action, pending] = useActionState(submitInquiry, initial);
  const formRef = useRef<HTMLFormElement>(null);
  // When the form first appeared (spam protection: robots submit instantly).
  const startedAt = useRef(0);

  // Remember when the form was shown (used for spam protection) and reset it after sending.
  useEffect(() => {
    if (state.status === "success") formRef.current?.reset();
    if (startedAt.current === 0 || state.status === "success") startedAt.current = Date.now();
  }, [state]);

  return (
    <form
      ref={formRef}
      action={(formData) => {
        formData.set("started_at", String(startedAt.current));
        action(formData);
      }}
      noValidate className={cn("grid grid-cols-1 gap-x-7 gap-y-5 border border-line bg-panel p-6 sm:grid-cols-2 md:p-7", className)}>
      <Field name="name" label="Name" required autoComplete="name" placeholder="Your name" state={state} />
      <Field name="email" label="Email" required type="email" autoComplete="email" placeholder="you@company.com" state={state} />
      <Field name="company" label="Company" autoComplete="organization" placeholder="Optional" state={state} />
      <Field name="subject" label="Subject" required placeholder="What is it about?" state={state} />
      <Field name="message" label="Message" required textarea placeholder="Tell me about your project" state={state} className="sm:col-span-2" />

      {/* Spam protection: hidden from people, filled in only by robots */}
      <div aria-hidden className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-5 sm:col-span-2">
        <button type="submit" disabled={pending} className="group inline-flex items-center gap-4 text-xs font-semibold uppercase tracking-[0.14em] text-ink disabled:opacity-60">
          <span className="min-w-[120px] border-b border-ink pb-1.5 text-left">{pending ? "Sending…" : "Send inquiry"}</span>
          <span className="flex size-11 items-center justify-center rounded-full bg-accent text-white transition-transform duration-300 group-hover:translate-x-1.5">
            <ArrowRight width={16} height={16} />
          </span>
        </button>
        <p role="status" aria-live="polite" className={cn("text-sm", state.status === "error" ? "text-[#ff8a94]" : "text-[#7ee2a2]")}>
          {state.message}
        </p>
      </div>
    </form>
  );
}
