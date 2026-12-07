import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { FaqForm } from "@/components/admin/faq-form";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Edit question" };

export default async function EditFaqPage({ params }: PageProps<"/admin/faqs/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const faq = await db.faq.findUnique({ where: { id } });
  if (!faq) notFound();
  return (
    <>
      <PageHeader title="Edit question" back={{ href: "/admin/faqs", label: "FAQs" }} />
      <FaqForm faq={faq} />
    </>
  );
}
