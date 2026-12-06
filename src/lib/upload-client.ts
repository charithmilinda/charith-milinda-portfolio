import { getBrowserClient } from "@/lib/supabase/browser";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/env";

/*
 * Browser-side photo helpers for the admin panel:
 * 1. prepareImage() shrinks big photos (longest side 2560 px) and converts them to WebP,
 *    so pages load fast. Small photos that are already efficient are left as they are.
 * 2. uploadFile() sends the file straight to Supabase Storage with a progress bar.
 *    Storage only accepts it because you're signed in as the admin.
 */

export const ACCEPTED_TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"] as const;
export const MAX_BYTES = 10 * 1024 * 1024;

export type PreparedImage = { blob: Blob; width: number; height: number; mime: (typeof ACCEPTED_TYPES)[number]; ext: string };

const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

export async function prepareImage(
  file: File,
  options: { maxSide?: number; quality?: number; crop?: { width: number; height: number }; keepPng?: boolean } = {},
): Promise<PreparedImage> {
  const { maxSide = 2560, quality = 0.85, crop, keepPng = false } = options;
  if (!(ACCEPTED_TYPES as readonly string[]).includes(file.type) && !(keepPng && file.type === "image/x-icon")) {
    throw new Error("Only JPG, PNG, WEBP or AVIF photos can be uploaded.");
  }

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("This file couldn't be opened as a photo.");
  }

  const srcW = bitmap.width;
  const srcH = bitmap.height;
  let sx = 0, sy = 0, sw = srcW, sh = srcH, outW: number, outH: number;

  if (crop) {
    // Fill the exact size (e.g. 1200 × 630 for the social sharing image), cutting off the edges.
    const scale = Math.max(crop.width / srcW, crop.height / srcH);
    sw = crop.width / scale;
    sh = crop.height / scale;
    sx = (srcW - sw) / 2;
    sy = (srcH - sh) / 2;
    outW = crop.width;
    outH = crop.height;
  } else {
    const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
    outW = Math.round(srcW * scale);
    outH = Math.round(srcH * scale);
  }

  const resized = outW !== srcW || outH !== srcH || Boolean(crop);
  const alreadyEfficient = file.type === "image/webp" || file.type === "image/avif";
  if (!resized && ((alreadyEfficient && file.size < 3 * 1024 * 1024) || (keepPng && file.type === "image/png"))) {
    bitmap.close();
    return { blob: file, width: srcW, height: srcH, mime: file.type as PreparedImage["mime"], ext: EXT[file.type] };
  }

  const canvas = document.createElement("canvas");
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Your browser couldn't process this photo.");
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bitmap, sx, sy, sw, sh, 0, 0, outW, outH);
  bitmap.close();

  const wantType = keepPng ? "image/png" : crop ? "image/jpeg" : "image/webp";
  let blob = await toBlob(canvas, wantType, quality);
  // Older browsers can't make WebP: fall back to JPG.
  if (!blob || blob.type !== wantType) blob = await toBlob(canvas, "image/jpeg", quality);
  if (!blob) throw new Error("Your browser couldn't process this photo.");

  // If converting made the file bigger and nothing was resized, keep the original.
  if (!resized && blob.size >= file.size && file.size <= MAX_BYTES) {
    return { blob: file, width: srcW, height: srcH, mime: file.type as PreparedImage["mime"], ext: EXT[file.type] };
  }
  if (blob.size > MAX_BYTES) throw new Error("This photo is still over 10 MB after compressing. Try a smaller one.");
  return { blob, width: outW, height: outH, mime: blob.type as PreparedImage["mime"], ext: EXT[blob.type] };
}

/** "My Photo (2).JPG" → "my-photo-2-k3j9x1" (a short random ending keeps every name unique) */
export function safeFileName(original: string) {
  const base = original
    .replace(/\.[^.]+$/, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  const random = Math.random().toString(36).slice(2, 8);
  return `${base || "photo"}-${random}`;
}

/** Sends a file to Supabase Storage. onProgress gets 0–100. */
export async function uploadFile(bucket: string, path: string, blob: Blob, onProgress?: (percent: number) => void): Promise<void> {
  const supabase = getBrowserClient();
  if (!supabase) throw new Error("The website isn't connected to Supabase.");
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Your login has expired. Please sign in again.");

  const url = `${SUPABASE_URL}/storage/v1/object/${bucket}/${path.split("/").map(encodeURIComponent).join("/")}`;
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", SUPABASE_PUBLISHABLE_KEY);
    xhr.setRequestHeader("Content-Type", blob.type || "application/octet-stream");
    xhr.setRequestHeader("x-upsert", "false");
    // File names never repeat, so browsers may keep photos for a year.
    xhr.setRequestHeader("cache-control", "max-age=31536000");
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable) onProgress?.(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) return resolve();
      let message = `Upload failed (${xhr.status}).`;
      try {
        const body = JSON.parse(xhr.responseText);
        if (/size|too large/i.test(body.message ?? body.error ?? "")) message = "This photo is over the 10 MB limit.";
        else if (xhr.status === 403 || xhr.status === 401) message = "Upload refused. Please sign in again.";
        else if (body.message) message = body.message;
      } catch {}
      reject(new Error(message));
    };
    xhr.onerror = () => reject(new Error("Network problem. Check your connection and try again."));
    xhr.send(blob);
  });
}
