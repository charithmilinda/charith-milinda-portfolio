import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/AuthForms";
import { isAdminSignedIn } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/env";

// Admin pages are always worked out fresh for the signed-in person.
export const instant = false;

const MESSAGES: Record<string, { tone: "ok" | "error"; text: string }> = {
  "not-admin": { tone: "error", text: "This account doesn't have admin access." },
  "link-expired": { tone: "error", text: "That link has expired or was already used. Ask for a new one below." },
  setup: { tone: "error", text: "The website isn't connected to Supabase yet. Fill in .env.local (see README) and restart." },
};

export default async function LoginPage({ searchParams }: PageProps<"/admin/login">) {
  const params = await searchParams;
  if (isSupabaseConfigured && (await isAdminSignedIn())) redirect("/admin");

  const error = typeof params.error === "string" ? params.error : undefined;
  const next = typeof params.next === "string" ? params.next : undefined;
  const notice = !isSupabaseConfigured
    ? MESSAGES.setup
    : error && MESSAGES[error]
      ? MESSAGES[error]
      : params["signed-out"]
        ? { tone: "ok" as const, text: "You've been signed out." }
        : undefined;

  return (
    <>
      <p className="text-xs tracking-[0.2em] text-muted">ADMIN ACCESS</p>
      <h1 className="mt-3 font-display text-6xl uppercase">Sign in</h1>
      <p className="mt-3 mb-9 text-muted">Manage your projects, photos and website content.</p>
      <LoginForm next={next} notice={notice} />
      <p className="mt-10 border-t border-line pt-6 text-[13px] leading-relaxed text-faint">
        There is no public sign-up. Only the site owner&apos;s administrator account can sign in here.
      </p>
    </>
  );
}
