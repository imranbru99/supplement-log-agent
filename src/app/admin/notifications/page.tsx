import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { deleteNotification } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All notices" };

export default async function AdminNoticesPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requirePermission("notifications.read");
  const query = await searchParams;
  const notices = await prisma.notification.findMany({
    orderBy: { createdAt: "desc" },
    take: 80,
    include: { user: { select: { name: true, email: true } } },
  });
  return (
    <>
      <PageIntro kicker="Notices" title="Notices on every shelf." />
      <Flash saved={query.saved} />
      <div className="sample-stack">
        {notices.map((notice) => (
          <article key={notice.id} className="glass card">
            <p className="kicker">
              {formatWhen(notice.createdAt)} · {notice.user.name}
            </p>
            <h2>{notice.title}</h2>
            <p>{notice.body}</p>
            <form action={deleteNotification}>
              <input type="hidden" name="id" value={notice.id} />
              <button className="btn btn-ghost" type="submit">
                Remove
              </button>
            </form>
          </article>
        ))}
      </div>
    </>
  );
}
