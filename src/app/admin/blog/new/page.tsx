import { PageIntro } from "@/components/bits";
import { PostForm } from "@/components/forms";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New post" };

export default async function NewPostPage() {
  await requirePermission("blog.write");
  return (
    <>
      <PageIntro kicker="Journal" title="Write a shelf note." lede="Explain how the list works. Do not name an amount or tell someone to start a product." />
      <PostForm />
    </>
  );
}
