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
