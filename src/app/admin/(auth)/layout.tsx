import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

// The sign-in screens: name and red circle on the left, the form on the right.
export default function AuthLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <aside className="relative hidden overflow-hidden border-r border-line bg-panel p-12 lg:flex lg:flex-col lg:justify-between">
        <div aria-hidden className="absolute -right-28 -bottom-28 size-[520px] rounded-full bg-accent" />
        <p className="relative font-display text-2xl tracking-wide">CHARITH MILINDA</p>
        <div className="relative">
          <p className="text-xs tracking-[0.2em] text-muted">PORTFOLIO</p>
          <p className="mt-3 font-display text-[clamp(64px,7vw,120px)] leading-[0.9] uppercase">
            Control
            <br />
            room
          </p>
        </div>
        <p className="relative text-xs tracking-[0.14em] text-muted">ADMIN ACCESS ONLY</p>
      </aside>
      <main className="flex items-center justify-center px-5 py-16">
        <div className="w-full max-w-[420px]">
          <p className="mb-10 font-display text-xl tracking-wide lg:hidden">CHARITH MILINDA</p>
          {children}
        </div>
      </main>
    </div>
  );
}
