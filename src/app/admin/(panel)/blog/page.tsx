import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ItemList } from "@/components/admin/item-list";
import { PageHeader } from "../page-header";

export const metadata = { title: "Blog" };

export default async function AdminBlogPage() {
  await requireAdmin();
  const rows = await db.post.findMany({ orderBy: [{ updatedAt: "desc" }] });
  const fmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium" });
  return (
    <>
      <PageHeader title="Blog" description="Articles for search, social and ads traffic. Each has a live SEO score in the editor." />
      <ItemList
        model="post"
        noun="article"
        newHref="/admin/blog/new"
        editBase="/admin/blog"
        items={rows.map((p) => ({
          id: p.id,
          title: p.title,
          subtitle: `${p.category} · ${p.readMinutes} min read · ${p.published && p.publishedAt ? `published ${fmt.format(p.publishedAt)}` : "draft"}`,
          image: p.coverUrl,
          accent: "#ff5a36",
          published: p.published,
          featured: p.featured,
          publicHref: `/blog/${p.slug}`,
          warning: !p.coverUrl ? "No cover image: social shares will look plain." : !p.focusKeyword ? "No focus keyword set." : undefined,
        }))}
      />
    </>
  );
}
