import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { PostForm } from "@/components/admin/post-form";
import { DeleteButton } from "@/components/admin/row-actions";
import { PageHeader } from "../../page-header";

export const metadata = { title: "Edit article" };

export default async function EditPostPage({ params }: PageProps<"/admin/blog/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const post = await db.post.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <PageHeader title={post.title} back={{ href: "/admin/blog", label: "Blog" }} />
      <PostForm post={post} footer={<DeleteButton model="post" id={post.id} name={post.title} />} />
    </>
  );
}
