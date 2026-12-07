import { requireAdmin } from "@/lib/auth";
import { FaqForm } from "@/components/admin/faq-form";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Add question" };

export default async function NewFaqPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Add question" back={{ href: "/admin/faqs", label: "FAQs" }} />
      <FaqForm />
    </>
  );
}
