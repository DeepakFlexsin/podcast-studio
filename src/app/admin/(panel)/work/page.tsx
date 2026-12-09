import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { categoryLabels, type Category } from "@/config/categories";
import { ItemList } from "@/components/admin/item-list";
import { PageHeader } from "../page-header";

export const metadata = { title: "Work" };

export default async function AdminWorkPage() {
  await requireAdmin();
  const rows = await db.work.findMany({ orderBy: [{ order: "asc" }, { year: "desc" }] });
  return (
    <>
      <PageHeader title="Work" description="Portfolio and case studies. Featured projects appear in the animated stacked showcase." />
      <ItemList
        model="work"
        noun="project"
        newHref="/admin/work/new"
        editBase="/admin/work"
        items={rows.map((w) => ({
          id: w.id,
          title: w.title,
          subtitle: `${w.client} · ${categoryLabels[w.category as Category] ?? w.category} · ${w.year}`,
          image: w.coverUrl,
          accent: w.accent,
          published: w.published,
          featured: w.featured,
          publicHref: `/development/${w.slug}`,
        }))}
      />
    </>
  );
}
