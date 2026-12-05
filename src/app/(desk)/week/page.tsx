import Link from "next/link";
import { PageIntro, StatusPill } from "@/components/bits";
import { prisma } from "@/lib/db";
import { dayNotFuture, parseDay, shiftDay, todayKey, weekKeys, weekdayLabel } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Week" };

export default async function WeekPage({ searchParams }: { searchParams: Promise<{ day?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const anchor = query.day && parseDay(query.day) ? query.day : todayKey();
  const days = weekKeys(anchor);
  const [bottles, marks] = await Promise.all([
    prisma.bottle.findMany({ where: { userId: user.id, active: true }, orderBy: { name: "asc" } }),
    prisma.mark.findMany({ where: { userId: user.id, day: { in: days } } }),
  ]);
  const lookup = new Map(marks.map((mark) => [`${mark.bottleId}:${mark.day}`, mark.status]));

  return (
    <>
      <PageIntro kicker="Week" title="Seven days of marks." lede="A dash means the day is still open for that name." />
      <p className="mark-row">
        <Link className="btn btn-ghost" href={`/week?day=${shiftDay(days[0], -1)}`}>
          Previous week
        </Link>
        <Link className="btn btn-ghost" href="/week">
          This week
        </Link>
        <Link className="btn btn-ghost" href={`/week?day=${shiftDay(days[6], 1)}`}>
          Next week
        </Link>
      </p>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Name</th>
              {days.map((day) => (
                <th key={day}>
                  <Link href={dayNotFuture(day) ? `/day?day=${day}` : "/today"}>
                    {weekdayLabel(day)}
                    <br />
                    {day.slice(5)}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {bottles.map((bottle) => (
              <tr key={bottle.id}>
                <td>
                  <Link href={`/bottles/${bottle.id}`}>{bottle.name}</Link>
                </td>
                {days.map((day) => {
                  const status = lookup.get(`${bottle.id}:${day}`);
                  return <td key={day}>{status ? <StatusPill status={status} /> : "—"}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
