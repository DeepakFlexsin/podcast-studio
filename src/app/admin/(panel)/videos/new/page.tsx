import { requireAdmin } from "@/lib/auth";
import { VideoForm } from "@/components/admin/video-form";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Add video" };

export default async function NewVideoPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Add video" back={{ href: "/admin/videos", label: "Videos" }} />
      <VideoForm />
    </>
  );
}
