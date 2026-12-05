import Link from "next/link";
import { AdviceLine, Flash, PageIntro } from "@/components/bits";
import { MarkButtons } from "@/components/mark-buttons";
import { prisma } from "@/lib/db";
import { todayKey } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Today" };

export default async function TodayPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const day = todayKey();
  const bottles = await prisma.bottle.findMany({
    where: { userId: user.id, active: true },
    orderBy: { name: "asc" },
    include: { marks: { where: { day } } },
  });

  return (
    <>
      <PageIntro kicker="Today" title={day} lede="Mark each active name taken or skipped. Open means you have not marked it." />
      <Flash saved={query.saved} error={query.error} />
      <AdviceLine />
      {bottles.length === 0 ? (
        <p>
          The shelf is empty. <Link href="/bottles/new">Add a name you already take</Link>.
        </p>
      ) : (
        <div className="sample-stack">
          {bottles.map((bottle) => {
            const mark = bottle.marks[0];
            return (
              <article key={bottle.id} className="glass card">
                <h2>
                  <Link href={`/bottles/${bottle.id}`}>{bottle.name}</Link>
                </h2>
                <p className="muted">{bottle.place || "No place noted"}</p>
                <MarkButtons bottleId={bottle.id} day={day} back="/today" current={mark?.status} />
              </article>
            );
          })}
        </div>
      )}
    </>
  );
}
