import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { listEnabled } from "@/lib/settings";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Office" };

export default async function AdminHome() {
  await requireDesk();
  const [people, bottles, marks, jobs, messages, enabled] = await Promise.all([
    prisma.user.count(),
    prisma.bottle.count(),
    prisma.mark.count(),
    prisma.job.count({ where: { status: "pending" } }),
    prisma.contactMessage.count(),
    listEnabled(),
  ]);
  return (
    <>
      <PageIntro
        kicker="Office"
        title="Every shelf on this install."
        lede={enabled ? "listEnabled is on. BOTTLE_DAY writes a tally and does not rewrite marks." : "listEnabled is off. BOTTLE_DAY skips."}
      />
      <div className="stats">
        <article className="glass stat">
          <span className="muted">People</span>
          <b>{people}</b>
        </article>
        <article className="glass stat">
          <span className="muted">Bottles</span>
          <b>{bottles}</b>
        </article>
        <article className="glass stat">
          <span className="muted">Marks</span>
          <b>{marks}</b>
        </article>
        <article className="glass stat">
          <span className="muted">Jobs waiting</span>
          <b>{jobs}</b>
        </article>
      </div>
      <p>
        <Link href="/admin/bottles">Bottles</Link> · <Link href="/admin/marks">Marks</Link> · <Link href="/admin/jobs">Jobs</Link> ·{" "}
        <Link href="/admin/contacts">Messages ({messages})</Link>
      </p>
    </>
  );
}
