import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Joins CSS class names, skipping empty ones. Later classes win over earlier ones. */
export function cn(...classes: ClassValue[]) {
  return twMerge(clsx(classes));
}

/** 1 → "01" */
export function pad2(n: number) {
  return String(n).padStart(2, "0");
}

/** "2025-03-01" → "March 2025" (the day is not shown). */
export function formatMonthYear(date: string | null) {
  if (!date) return null;
  const [y, m] = date.split("-").map(Number);
  if (!y || !m) return null;
  const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  return `${months.at(m - 1)} ${y}`;
}

export function yearOf(date: string | null) {
  return date ? date.slice(0, 4) : null;
}

/** "My New Project!" → "my-new-project" */
export function slugify(text: string) {
  return text
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120)
    .replace(/-+$/g, "");
}

