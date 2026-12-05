import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { deletePost } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function EditPostPage({ params, searchParams }: Props) {
  await requirePermission("blog.write");
  const { id } = await params;
  const query = await searchParams;
  const post = await prisma.blogPost.findUnique({ where: { id } });
  if (!post) notFound();
  return (
    <>
      <PageIntro kicker="Journal" title={post.title} />
      <Flash saved={query.saved} error={query.error} />
      <PostForm post={post} />
      <form action={deletePost} className="fields" style={{ marginTop: "1rem" }}>
        <input type="hidden" name="id" value={post.id} />
        <label className="checks">
          <span>
            <input type="checkbox" name="confirm" /> Remove this post
          </span>
        </label>
        <button className="btn btn-ghost" type="submit">
          Delete post
        </button>
      </form>
    </>
  );
}
