import Link from "next/link";
import { PageIntro, StatusPill } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Skipped" };

export default async function SkippedPage() {
  const user = await requireUser();
  const marks = await prisma.mark.findMany({
    where: { userId: user.id, status: "skipped" },
    include: { bottle: true },
    orderBy: { day: "desc" },
    take: 80,
  });
  return (
    <>
      <PageIntro
        kicker="Skipped"
        title="Days you marked skipped."
        lede="This list is a record of marks. It does not tell you to skip a name again."
      />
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
              <td>
                <Link href={`/day?day=${mark.day}`}>{mark.day}</Link>
              </td>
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
      {marks.length === 0 ? <p>No skipped marks on this shelf.</p> : null}
    </>
  );
}
