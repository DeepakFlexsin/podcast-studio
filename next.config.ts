import type { NextConfig } from "next";

// Suppress pg's SSL deprecation warning (harmless, fixed in pg v9)
const originalEmit = process.emit.bind(process);
(process.emit as Function) = (event: string, warning: unknown) => {
  if (event === "warning" && warning instanceof Error && warning.message.includes("SSL modes")) return false;
  return originalEmit(event, warning);
};

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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
