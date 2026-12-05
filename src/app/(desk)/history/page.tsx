import Link from "next/link";
import { PageIntro, StatusPill } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isStatus } from "@/lib/marks";
import { requireUser } from "@/server/session";

export const metadata = { title: "History" };

export default async function HistoryPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const status = query.status && isStatus(query.status) ? query.status : "";
  const marks = await prisma.mark.findMany({
    where: { userId: user.id, ...(status ? { status } : {}) },
    include: { bottle: true },
    orderBy: [{ day: "desc" }, { markedAt: "desc" }],
    take: 120,
  });
  return (
    <>
      <PageIntro kicker="History" title="Every mark on this shelf." lede="Filter to taken or skipped, or read the full list." />
      <p className="mark-row">
        <Link className="btn btn-ghost" href="/history">
          All
        </Link>
        <Link className="btn btn-ghost" href="/history?status=taken">
          Taken
        </Link>
        <Link className="btn btn-ghost" href="/history?status=skipped">
          Skipped
        </Link>
      </p>
      <table className="data">
        <thead>
          <tr>
            <th>Day</th>
            <th>Name</th>
            <th>Mark</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {marks.map((mark) => (
            <tr key={mark.id}>
              <td>{mark.day}</td>
              <td>
                <Link href={`/bottles/${mark.bottleId}`}>{mark.bottle.name}</Link>
              </td>
              <td>
                <StatusPill status={mark.status} />
              </td>
              <td>{mark.note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
