import Link from "next/link";
import { PageIntro, StatusPill } from "@/components/bits";
import { prisma } from "@/lib/db";
import { isStatus } from "@/lib/marks";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All marks" };

export default async function AdminMarksPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  await requirePermission("bottles.read.all");
  const query = await searchParams;
  const status = query.status && isStatus(query.status) ? query.status : "";
  const marks = await prisma.mark.findMany({
    where: status ? { status } : {},
    include: { bottle: true, user: true },
    orderBy: [{ day: "desc" }, { markedAt: "desc" }],
    take: 150,
  });
  return (
    <>
      <PageIntro kicker="Marks" title="Taken and skipped across shelves." lede="Open a bottle to change a mark. This ledger does not add an amount." />
      <p className="mark-row">
        <Link className="btn btn-ghost" href="/admin/marks">
          All
        </Link>
        <Link className="btn btn-ghost" href="/admin/marks?status=taken">
          Taken
        </Link>
        <Link className="btn btn-ghost" href="/admin/marks?status=skipped">
          Skipped
        </Link>
      </p>
      <table className="data">
        <thead>
          <tr>
            <th>Day</th>
            <th>Name</th>
            <th>Person</th>
            <th>Mark</th>
          </tr>
        </thead>
        <tbody>
          {marks.map((mark) => (
            <tr key={mark.id}>
              <td>{mark.day}</td>
              <td>
                <Link href={`/admin/bottles/${mark.bottleId}`}>{mark.bottle.name}</Link>
              </td>
              <td>{mark.user.name}</td>
              <td>
                <StatusPill status={mark.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
