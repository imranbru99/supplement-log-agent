import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { monthCells, monthKey, parseMonth, shiftMonth, WEEKDAYS } from "@/lib/format";
import { requireUser } from "@/server/session";

export const metadata = { title: "Calendar" };

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ month?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const month = query.month && parseMonth(query.month) ? query.month : monthKey();
  const marks = await prisma.mark.findMany({ where: { userId: user.id, day: { startsWith: month } } });
  const counts = new Map<string, { taken: number; skipped: number }>();
  for (const mark of marks) {
    const row = counts.get(mark.day) || { taken: 0, skipped: 0 };
    if (mark.status === "taken") row.taken += 1;
    if (mark.status === "skipped") row.skipped += 1;
    counts.set(mark.day, row);
  }
  const cells = monthCells(month);

  return (
    <>
      <PageIntro kicker="Calendar" title={month} lede="Each tile counts taken and skipped marks. Open a day to change them." />
      <p className="mark-row">
        <Link className="btn btn-ghost" href={`/calendar?month=${shiftMonth(month, -1)}`}>
          Previous month
        </Link>
        <Link className="btn btn-ghost" href="/calendar">
          This month
        </Link>
        <Link className="btn btn-ghost" href={`/calendar?month=${shiftMonth(month, 1)}`}>
          Next month
        </Link>
      </p>
      <div className="month-grid">
        {WEEKDAYS.map((label) => (
          <strong key={label}>{label}</strong>
        ))}
      </div>
      <div className="month-grid">
        {cells.map((day, index) => {
          if (!day) return <div key={`empty-${index}`} />;
          const count = counts.get(day);
          return (
            <Link key={day} className="glass day-cell" href={`/day?day=${day}`}>
              <strong>{Number(day.slice(-2))}</strong>
              <small>{count ? `${count.taken} taken` : "Open"}</small>
              <small>{count?.skipped ? `${count.skipped} skipped` : ""}</small>
            </Link>
          );
        })}
      </div>
    </>
  );
}
