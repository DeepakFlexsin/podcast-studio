import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { ServiceForm } from "@/components/admin/service-form";
import { DeleteButton } from "@/components/admin/row-actions";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Edit service" };

export default async function EditServicePage({ params }: PageProps<"/admin/services/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const service = await db.service.findUnique({ where: { id } });
  if (!service) notFound();
  return (
    <>
      <PageHeader title={service.title} back={{ href: "/admin/services", label: "Services" }} />
      <ServiceForm service={service} footer={<DeleteButton model="service" id={service.id} name={service.title} />} />
    </>
  );
}
