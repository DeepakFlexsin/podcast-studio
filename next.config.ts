import type { NextConfig } from "next";

// Suppress pg's SSL deprecation warning (harmless, fixed in pg v9)
const originalEmit = process.emit.bind(process) as typeof process.emit;
process.emit = function (event: string, ...args: unknown[]) {
  if (event === "warning" && args[0] instanceof Error && (args[0] as Error).message.includes("SSL modes")) return false;
  return originalEmit(event as NodeJS.Signals, ...(args as []));
} as typeof process.emit;

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The separate Services and Work pages were merged into /development, /editing and /talent.
  // Old links (search results, shared URLs) go to the right new page.
  async redirects() {
    const to = (dest: string, slugs: string[]) => slugs.map((s) => ({ source: `/services/${s}`, destination: dest, permanent: true }));
    return [
      ...to("/talent", ["celebrity-brand-promotions", "celebrity-appearances-events", "influencer-campaigns"]),
      ...to("/editing", ["reels-shorts-editing", "youtube-video-editing", "ad-films-brand-videos"]),
      { source: "/services/:slug", destination: "/development", permanent: true },
      { source: "/services", destination: "/development", permanent: true },
      { source: "/work/:slug", destination: "/development/:slug", permanent: true },
      { source: "/work", destination: "/development#builds", permanent: true },
    ];
  },
  images: {
    // Admins can paste image URLs from any HTTPS host (talent photos, project shots).
    remotePatterns: [{ protocol: "https", hostname: "**" }],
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
