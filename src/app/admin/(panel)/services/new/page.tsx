import { requireAdmin } from "@/lib/auth";
import { ServiceForm } from "@/components/admin/service-form";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Add service" };

export default async function NewServicePage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Add service" back={{ href: "/admin/services", label: "Services" }} />
      <ServiceForm />
    </>
  );
}
