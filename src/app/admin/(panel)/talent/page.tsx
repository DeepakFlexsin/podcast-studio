import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { compactNumber } from "@/lib/list";
import { ItemList } from "@/components/admin/item-list";
import { PageHeader } from "../page-header";

export const metadata = { title: "Talent" };

export default async function AdminTalentPage() {
  await requireAdmin();
  const rows = await db.talent.findMany({ orderBy: [{ order: "asc" }, { createdAt: "desc" }] });
  return (
    <>
      <PageHeader title="Talent" description="Celebrities and creators shown in the talent roster. Only consenting, published profiles appear on the site." />
      <ItemList
        model="talent"
        noun="profile"
        newHref="/admin/talent/new"
        editBase="/admin/talent"
        items={rows.map((t) => ({
          id: t.id,
          title: t.name,
          subtitle: `${t.category}${t.reach ? ` · ${compactNumber(t.reach)} followers` : ""}`,
          image: t.imageUrl,
          accent: t.accent,
          published: t.published,
          featured: t.featured,
          publicHref: `/talent/${t.slug}`,
          warning: t.consent ? undefined : "No consent recorded: can't be published",
        }))}
      />
    </>
  );
}
