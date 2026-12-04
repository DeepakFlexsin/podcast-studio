import { requireAdmin } from "@/lib/auth";
import { TalentForm } from "@/components/admin/talent-form";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Add talent" };

export default async function NewTalentPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Add talent" back={{ href: "/admin/talent", label: "Talent" }} />
      <TalentForm />
    </>
  );
}
