import type { NextConfig } from "next";

// The Supabase project address comes from the environment settings (.env.local or Vercel).
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const isLocalSupabase = /^http:\/\/(127\.0\.0\.1|localhost)/.test(supabaseUrl);

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // Photos are served from Supabase Storage and resized by Next.js for each screen size.
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
        pathname: "/storage/v1/object/public/**",
      },
    ],
    // Only used when testing against a database on this computer.
    unoptimized: isLocalSupabase,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
