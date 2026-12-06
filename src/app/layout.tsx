import type { Metadata, Viewport } from "next";
import { Anton, Inter } from "next/font/google";
import { getSiteSettings } from "@/lib/data";
import { SITE_URL } from "@/lib/env";
import "./globals.css";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--font-anton", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const { site } = await getSiteSettings();
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: site.site_title, template: `%s | ${site.site_name}` },
    description: site.meta_description,
    applicationName: site.site_name,
    authors: [{ name: site.site_name }],
    alternates: { canonical: "/" },
    openGraph: {
      type: "website",
      siteName: site.site_name,
      title: site.site_title,
      description: site.meta_description,
      url: "/",
    },
    twitter: { card: "summary_large_image", title: site.site_title, description: site.meta_description },
    // Your own favicon if uploaded in Admin → Website Settings, otherwise the red circle.
    icons: { icon: site.favicon_url ?? "/icon.svg" },
  };
}

export const viewport: Viewport = { themeColor: "#0a0a0a", colorScheme: "dark" };

// The outer frame shared by the public website and the admin panel.
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anton.variable} ${inter.variable}`}>
      <body className="min-h-dvh overflow-x-hidden">{children}</body>
    </html>
  );
}
