import Link from "next/link";
import { AdviceLine, Flash, PageIntro } from "@/components/bits";
import { MarkButtons } from "@/components/mark-buttons";
import { prisma } from "@/lib/db";
import { dayNotFuture, parseDay, shiftDay, todayKey } from "@/lib/format";
import { closeDay } from "@/server/bottle-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Day board" };

export default async function DayPage({
  searchParams,
}: {
  searchParams: Promise<{ day?: string; saved?: string; error?: string }>;
}) {
  const user = await requireUser();
  const query = await searchParams;
  const requested = query.day && parseDay(query.day) ? query.day : todayKey();
  const day = dayNotFuture(requested) ? requested : todayKey();
  const bottles = await prisma.bottle.findMany({
    where: { userId: user.id, active: true },
    orderBy: { name: "asc" },
    include: { marks: { where: { day } } },
  });

  return (
    <>
      <PageIntro
        kicker="Day board"
        title={day}
        lede="Move a day at a time. Closing the day queues BOTTLE_DAY. It does not change the marks."
      />
      <Flash saved={query.saved} error={query.error} />
      {requested !== day ? <p className="note-bad">Future days stay closed. Showing today instead.</p> : null}
      <p className="mark-row">
        <Link className="btn btn-ghost" href={`/day?day=${shiftDay(day, -1)}`}>
          Previous day
        </Link>
        <Link className="btn btn-ghost" href="/today">
          Today
        </Link>
        {dayNotFuture(shiftDay(day, 1)) ? (
          <Link className="btn btn-ghost" href={`/day?day=${shiftDay(day, 1)}`}>
            Next day
          </Link>
        ) : null}
      </p>
      <AdviceLine />
      <div className="sample-stack">
        {bottles.map((bottle) => (
          <article key={bottle.id} className="glass card">
            <h2>{bottle.name}</h2>
            <p className="muted">{bottle.place || "No place noted"}</p>
            <MarkButtons bottleId={bottle.id} day={day} back="/day" current={bottle.marks[0]?.status} />
          </article>
        ))}
      </div>
      <form action={closeDay} className="fields" style={{ marginTop: "1rem" }}>
        <input type="hidden" name="day" value={day} />
        <button className="btn" type="submit">
          Close this day
        </button>
      </form>
    </>
  );
}
