"use client";

import Link from "next/link";
import { useActionState } from "react";
import { sendResetLink, signIn, updatePassword, type AuthState } from "@/actions/admin/auth";
import { Button } from "@/components/ui/button";
import { Field, Input, Notice } from "@/components/ui/form";

export function LoginForm({ next, notice }: { next?: string; notice?: { tone: "ok" | "error"; text: string } }) {
  const [state, action, pending] = useActionState<AuthState, FormData>(signIn, {});
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {state.error ? <Notice tone="error">{state.error}</Notice> : notice ? <Notice tone={notice.tone}>{notice.text}</Notice> : null}
      <input type="hidden" name="next" value={next ?? ""} />
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} key={state.email} autoFocus />
      </Field>
      <Field
        label="Password"
        htmlFor="password"
        aside={
          <Link href="/admin/forgot-password" className="text-[13px] text-muted underline-offset-4 hover:text-ink hover:underline">
            Forgot password?
          </Link>
        }
      >
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <Button type="submit" variant="primary" size="lg" disabled={pending} className="mt-2">
        {pending ? "Signing in…" : "SIGN IN"}
      </Button>
    </form>
  );
}

export function ForgotForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(sendResetLink, {});
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      {state.ok ? <Notice tone="ok">{state.ok}</Notice> : null}
      <Field label="Email" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="username" required defaultValue={state.email} key={state.email} autoFocus />
      </Field>
      <Button type="submit" variant="primary" size="lg" disabled={pending}>
        {pending ? "Sending…" : "SEND RESET LINK"}
      </Button>
      <Link href="/admin/login" className="text-sm text-muted hover:text-ink">
        ← Back to sign in
      </Link>
    </form>
  );
}

export function NewPasswordForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePassword, {});
  return (
    <form action={action} className="flex flex-col gap-5" noValidate>
      {state.error ? <Notice tone="error">{state.error}</Notice> : null}
      <Field label="New password" htmlFor="password" hint="At least 10 characters. A short sentence works well.">
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={10} autoFocus />
      </Field>
      <Field label="Type it again" htmlFor="confirm">
        <Input id="confirm" name="confirm" type="password" autoComplete="new-password" required />
      </Field>
      <Button type="submit" variant="primary" size="lg" disabled={pending}>
        {pending ? "Saving…" : "SAVE NEW PASSWORD"}
      </Button>
    </form>
  );
}
