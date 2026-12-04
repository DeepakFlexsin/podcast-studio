import { toList } from "./list";
import type { Video } from "@/generated/prisma/client";
import type { VideoItem } from "@/components/video/types";

/** DB row → the plain shape client components need. */
export function toVideoItem(v: Video): VideoItem {
  return {
    slug: v.slug,
    title: v.title,
    client: v.client,
    category: v.category,
    format: v.format,
    videoUrl: v.videoUrl,
    embedUrl: v.embedUrl,
    posterUrl: v.posterUrl,
    beforeUrl: v.beforeUrl,
    description: v.description,
    tools: toList(v.tools),
    duration: v.duration,
    views: v.views,
    accent: v.accent,
  };
}
