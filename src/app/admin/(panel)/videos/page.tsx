import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { videoCategories, type VideoCategory } from "@/config/categories";
import { viewsLabel } from "@/lib/video";
import { ItemList } from "@/components/admin/item-list";
import { PageHeader } from "../page-header";

export const metadata = { title: "Videos" };

export default async function AdminVideosPage() {
  await requireAdmin();
  const rows = await db.video.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <PageHeader title="Videos" description="Your editing portfolio, shown on /editing and in the home page reels rail." />
      <ItemList
        model="video"
        noun="video"
        newHref="/admin/videos/new"
        editBase="/admin/videos"
        items={rows.map((v) => ({
          id: v.id,
          title: v.title,
          subtitle: [videoCategories[v.category as VideoCategory] ?? v.category, v.format, v.duration, viewsLabel(v.views), v.beforeUrl && "before/after"]
            .filter(Boolean)
            .join(" · "),
          image: v.posterUrl,
          accent: v.accent,
          published: v.published,
          featured: v.featured,
          publicHref: "/editing#edits",
          warning: !v.videoUrl && !v.embedUrl ? "No video yet" : undefined,
        }))}
      />
    </>
  );
}
