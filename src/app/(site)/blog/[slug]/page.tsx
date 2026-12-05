import Link from "next/link";
import { notFound } from "next/navigation";
import { AdviceLine } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatDay } from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  return { title: post?.title || "Journal" };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const post = await prisma.blogPost.findFirst({ where: { slug, published: true } });
  if (!post) notFound();
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <p className="kicker">{formatDay(post.publishedAt)} · {post.authorName}</p>
      <h1>{post.title}</h1>
      <p className="lede">{post.excerpt}</p>
      {post.content.split("\n\n").map((paragraph) => (
        <p key={paragraph.slice(0, 24)}>{paragraph}</p>
      ))}
      <AdviceLine />
      <p>
        <Link href="/blog">All notes</Link>
      </p>
    </article>
  );
}
