import type { ComponentProps } from "react";

// Simple line icons for the admin panel (from the approved design).
const PATHS = {
  overview: "M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z",
  projects: "M3 7h18v13H3zM8 7V4h8v3",
  categories: "M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z",
  services: "M12 2v20M2 12h20M5 5l14 14M19 5 5 19",
  statistics: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  profile: "M12 8m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6",
  testimonials: "M4 4h16v12H8l-4 4z",
  contact: "M3 5h18v14H3zM3 6l9 7 9-7",
  inquiries: "M4 4h16v16H4zM4 14h5l1 3h4l1-3h5",
  settings: "M12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2",
  external: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
  logout: "M15 4h5v16h-5M10 8l-4 4 4 4M6 12h11",
  plus: "M12 5v14M5 12h14",
  search: "M11 11m-7 0a7 7 0 1 0 14 0a7 7 0 1 0-14 0M21 21l-5-5",
  drag: "M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01",
  star: "M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z",
  copy: "M8 8h12v12H8zM4 16V4h12",
  trash: "M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3",
  archive: "M3 4h18v4H3zM5 8v12h14V8M10 12h4",
  restore: "M4 12a8 8 0 1 0 3-6.2M4 4v5h5",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0-6 0",
  edit: "M4 20h4L19 9l-4-4L4 16zM14 6l4 4",
  upload: "M12 16V4M7 9l5-5 5 5M4 16v4h16v-4",
  image: "M3 4h18v16H3zM3 16l5-5 4 4 3-3 6 6M15.5 8.5m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M6 6l12 12M18 6 6 18",
  check: "M4 12l5 5L20 6",
  mail: "M3 5h18v14H3zM3 6l9 7 9-7",
  replace: "M4 7h13l-3-3M20 17H7l3 3",
} as const;

export type AdminIconName = keyof typeof PATHS;

export function AdminIcon({ name, className, ...props }: { name: AdminIconName } & ComponentProps<"svg">) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden className={className ?? "size-[18px] shrink-0"} {...props}>
      <path d={PATHS[name]} />
    </svg>
  );
}
