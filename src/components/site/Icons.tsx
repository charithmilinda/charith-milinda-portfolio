import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = { fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const ArrowRight = (p: P) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden {...base} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const ArrowLeft = (p: P) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden {...base} {...p}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
export const ArrowUp = (p: P) => (
  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden {...base} strokeWidth={2.4} {...p}><path d="M12 19V5M6 11l6-6 6 6" /></svg>
);
export const ArrowUpRight = (p: P) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden {...base} {...p}><path d="M7 17 17 7M8 7h9v9" /></svg>
);
export const Close = (p: P) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden {...base} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>
);
export const Menu = (p: P) => (
  <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden {...base} {...p}><path d="M4 8h16M4 16h10" /></svg>
);
export const Asterisk = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...base} {...p}><path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" /></svg>
);
export const Mail = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...base} strokeWidth={1.6} {...p}><rect x="3" y="5" width="18" height="14" /><path d="m3 6 9 7 9-7" /></svg>
);
export const Phone = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...base} strokeWidth={1.6} {...p}><path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5a2 2 0 0 1 2-2" /></svg>
);
export const Pin = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...base} strokeWidth={1.6} {...p}><path d="M12 21s-7-6-7-12a7 7 0 0 1 14 0c0 6-7 12-7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>
);
export const LinkedIn = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...base} strokeWidth={1.6} {...p}><rect x="3" y="3" width="18" height="18" /><path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" /></svg>
);
export const LinkIcon = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden {...base} strokeWidth={1.6} {...p}><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1" /></svg>
);
export const Quote = (p: P) => (
  <svg viewBox="0 0 34 26" width="34" height="26" aria-hidden fill="currentColor" {...p}><path d="M0 26V14C0 6 4 1 12 0l1 4c-4 1-6 4-6 8h6v14H0Zm20 0V14c0-8 4-13 12-14l1 4c-4 1-6 4-6 8h6v14H20Z" /></svg>
);

/** Service icons, chosen by name in the admin panel. Unknown names fall back to "spark". */
const SERVICE_PATHS: Record<string, string> = {
  "clipboard-check": "M6 8h28M6 20h18M6 32h24M28 26l4 4 7-8",
  hammer: "M5 34h30M8 34V14l12-8 12 8v20M15 34V22h10v12",
  target: "M20 20m-14 0a14 14 0 1 0 28 0a14 14 0 1 0-28 0M20 20m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0",
  cpu: "M6 6h28v28H6zM13 13h14v14H13z",
  spark: "M20 4v32M4 20h32M8.7 8.7l22.6 22.6M31.3 8.7 8.7 31.3",
  layers: "M20 5 4 13l16 8 16-8-16-8zM4 20l16 8 16-8M4 27l16 8 16-8",
  chart: "M6 34V18M15 34V8M24 34V22M33 34V13M3 35h34",
  compass: "M20 20m-15 0a15 15 0 1 0 30 0a15 15 0 1 0-30 0M26 14l-4 9-9 4 4-9z",
};
export const SERVICE_ICON_NAMES = Object.keys(SERVICE_PATHS);

export function ServiceIcon({ name, className }: { name: string | null; className?: string }) {
  const d = SERVICE_PATHS[name ?? ""] ?? SERVICE_PATHS.spark;
  return (
    <svg viewBox="0 0 40 40" width="40" height="40" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth={2}>
      <path d={d} />
    </svg>
  );
}
