import Link from "next/link";
import { AdviceLine, PageIntro, StatusPill } from "@/components/bits";
import { prisma } from "@/lib/db";
import { todayKey } from "@/lib/format";
import { listEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const day = todayKey();
  const [bottles, marks, unread, enabled] = await Promise.all([
    prisma.bottle.count({ where: { userId: user.id, active: true } }),
    prisma.mark.findMany({ where: { userId: user.id, day }, include: { bottle: true } }),
    prisma.notification.count({ where: { userId: user.id, read: false } }),
    listEnabled(),
  ]);
  const live = marks.filter((mark) => mark.bottle.active);
  const taken = live.filter((mark) => mark.status === "taken").length;
  const skipped = live.filter((mark) => mark.status === "skipped").length;
  const open = Math.max(bottles - live.length, 0);

  return (
    <>
      <PageIntro
        kicker="Your shelf"
        title={`Hello, ${user.name.split(" ")[0]}.`}
        lede={`${day} has ${bottles} active names. Unread notices: ${unread}.`}
      />
      <p className="muted">
        {enabled
          ? "listEnabled is on, so BOTTLE_DAY will write a day tally and leave marks as you set them."
          : "listEnabled is off, so BOTTLE_DAY will skip and leave marks unchanged."}
      </p>
      <div className="stats">
        <article className="glass stat">
          <span className="muted">Names</span>
          <b>{bottles}</b>
        </article>
        <article className="glass stat">
          <span className="muted">Taken</span>
          <b>{taken}</b>
        </article>
        <article className="glass stat">
          <span className="muted">Skipped</span>
          <b>{skipped}</b>
        </article>
        <article className="glass stat">
          <span className="muted">Open</span>
          <b>{open}</b>
        </article>
      </div>
      <AdviceLine />
      {live.length ? (
        <ul>
          {live.map((mark) => (
            <li key={mark.id}>
              <Link href={`/bottles/${mark.bottleId}`}>{mark.bottle.name}</Link> <StatusPill status={mark.status} />
            </li>
          ))}
        </ul>
      ) : (
        <p>
          No marks for today yet. <Link href="/today">Open today</Link>
          {bottles === 0 ? (
            <>
              {" "}
              or <Link href="/bottles/new">add a name</Link>
            </>
          ) : null}
          .
        </p>
      )}
    </>
  );
}
