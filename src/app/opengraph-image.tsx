import { ImageResponse } from "next/og";
import { cacheLife, cacheTag } from "next/cache";
import { getSiteSettings, TAGS } from "@/lib/data";

/** Downloads the uploaded picture once and keeps it (refreshed when settings are saved). */
async function imageAsDataUrl(url: string) {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.settings);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`status ${res.status}`);
  const type = res.headers.get("content-type") ?? "image/jpeg";
  return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
}

// The picture shown when the website is shared on LinkedIn, WhatsApp, etc.
// (Replaced by your own sharing image if you upload one in the admin panel.)
export const alt = "Personal portfolio";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const { site, hero } = await getSiteSettings();

  // Your own sharing image (uploaded in Admin → Website Settings) is used when there is one.
  if (site.social_image_url) {
    try {
      const data = await imageAsDataUrl(site.social_image_url);
      return new ImageResponse(
        (
          <img src={data} alt="" width={1200} height={630} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
        ),
        size,
      );
    } catch (error) {
      console.error("[og] couldn't load the uploaded sharing image, using the generated one:", error);
    }
  }

  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#0a0a0a", color: "#f5f5f5", position: "relative", padding: 72 }}>
        <div style={{ position: "absolute", right: -80, top: -60, width: 520, height: 520, borderRadius: 9999, background: "#e32636" }} />
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%", position: "relative" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 22, letterSpacing: 4, color: "#a0a0a0" }}>
            <div style={{ width: 12, height: 12, borderRadius: 9999, background: "#e32636" }} />
            {hero.label}
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 96, fontWeight: 800, lineHeight: 0.95, textTransform: "uppercase" }}>
            {site.site_name.split(" ").map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <div style={{ fontSize: 28, color: "#c8c8c8", maxWidth: 760 }}>{site.meta_description}</div>
        </div>
      </div>
    ),
    size,
  );
}
