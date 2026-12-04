import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { VideoForm } from "@/components/admin/video-form";
import { DeleteButton } from "@/components/admin/row-actions";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Edit video" };

export default async function EditVideoPage({ params }: PageProps<"/admin/videos/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const video = await db.video.findUnique({ where: { id } });
  if (!video) notFound();
  return (
    <>
      <PageHeader title={video.title} back={{ href: "/admin/videos", label: "Videos" }} />
      <VideoForm video={video} footer={<DeleteButton model="video" id={video.id} name={video.title} />} />
    </>
  );
}
