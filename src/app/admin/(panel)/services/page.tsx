import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { formatINR } from "@/lib/utils";
import { categoryLabels, serviceHref, type Category } from "@/config/categories";
import { ItemList } from "@/components/admin/item-list";
import { PageHeader } from "../page-header";

export const metadata = { title: "Services" };

export default async function AdminServicesPage() {
  await requireAdmin();
  const rows = await db.service.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }] });
  return (
    <>
      <PageHeader title="Services" description="Talent, software and content services. Each gets its own page with an enquiry form." />
      <ItemList
        model="service"
        noun="service"
        newHref="/admin/services/new"
        editBase="/admin/services"
        items={rows.map((s) => ({
          id: s.id,
          title: s.title,
          subtitle: `${categoryLabels[s.category as Category] ?? s.category} · ${s.startingPrice ? `from ${formatINR(s.startingPrice)}` : "custom quote"}`,
          image: null,
          accent: "#ff5a36",
          published: s.published,
          featured: s.featured,
          publicHref: serviceHref(s.category),
        }))}
      />
    </>
  );
}
