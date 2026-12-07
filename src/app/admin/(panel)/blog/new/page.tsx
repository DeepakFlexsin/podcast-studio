import { requireAdmin } from "@/lib/auth";
import { PostForm } from "@/components/admin/post-form";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Write article" };

export default async function NewPostPage() {
  await requireAdmin();
  return (
    <>
      <PageHeader title="Write article" back={{ href: "/admin/blog", label: "Blog" }} />
      <PostForm />
    </>
  );
}
