import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen } from "@/lib/format";
import { markAllNotifications, markNotification } from "@/server/account-actions";
import { dismissOwnNotice } from "@/server/admin-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Notices" };

export default async function NoticesPage() {
  const user = await requireUser();
  const notices = await prisma.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 40,
  });
  return (
    <>
      <PageIntro kicker="Notices" title="Day tallies and shelf notes." lede="A BOTTLE_DAY notice repeats the counts and the one sentence about changing the list." />
      <form action={markAllNotifications}>
        <button className="btn btn-ghost" type="submit">
          Mark all read
        </button>
      </form>
      <div className="sample-stack" style={{ marginTop: "1rem" }}>
        {notices.map((notice) => (
          <article key={notice.id} className="glass card">
            <p className="kicker">{formatWhen(notice.createdAt)} · {notice.read ? "Read" : "Unread"}</p>
            <h2>{notice.title}</h2>
            <p>{notice.body}</p>
            <div className="mark-row">
              {notice.read ? null : (
                <form action={markNotification}>
                  <input type="hidden" name="id" value={notice.id} />
                  <button className="btn btn-ghost" type="submit">
                    Mark read
                  </button>
                </form>
              )}
              <form action={dismissOwnNotice}>
                <input type="hidden" name="id" value={notice.id} />
                <button className="btn btn-ghost" type="submit">
                  Remove
                </button>
              </form>
            </div>
          </article>
        ))}
      </div>
      {notices.length === 0 ? <p>No notices yet. Close a day after the office runs the queue.</p> : null}
    </>
  );
}
