import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteMessage } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export default async function ContactDetailPage({ params }: Props) {
  await requirePermission("messages.read");
  const { id } = await params;
  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) notFound();
  return (
    <>
      <PageIntro kicker={formatWhen(message.createdAt)} title={message.subject} lede={`${message.name} · ${message.email}`} />
      <article className="glass card">
        <p>{message.message}</p>
      </article>
      <form action={deleteMessage}>
        <input type="hidden" name="id" value={message.id} />
        <button className="btn btn-ghost" type="submit">
          Remove message
        </button>
      </form>
    </>
  );
}
