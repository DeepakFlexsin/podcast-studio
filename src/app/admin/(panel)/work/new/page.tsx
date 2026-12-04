import { requireAdmin } from "@/lib/auth";
import { WorkForm } from "@/components/admin/work-form";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Add project" };

export default async function NewWorkPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Add project" back={{ href: "/admin/work", label: "Work" }} />
      <WorkForm />
    </>
  );
}
