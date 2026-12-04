import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { WorkForm } from "@/components/admin/work-form";
import { DeleteButton } from "@/components/admin/row-actions";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Edit project" };

export default async function EditWorkPage({ params }: PageProps<"/admin/work/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const work = await db.work.findUnique({ where: { id } });
  if (!work) notFound();
  return (
    <>
      <PageHeader title={work.title} back={{ href: "/admin/work", label: "Work" }} />
      <WorkForm work={work} footer={<DeleteButton model="work" id={work.id} name={work.title} />} />
    </>
  );
}
