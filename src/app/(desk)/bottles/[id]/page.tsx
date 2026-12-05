import Link from "next/link";
import { notFound } from "next/navigation";
import { AdviceLine, Flash, PageIntro, StatusPill } from "@/components/bits";
import { MarkNoteForm } from "@/components/mark-buttons";
import { prisma } from "@/lib/db";
import { todayKey } from "@/lib/format";
import { removeBottle } from "@/server/bottle-actions";
import { requireUser } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function BottlePage({ params, searchParams }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const query = await searchParams;
  const bottle = await prisma.bottle.findFirst({
    where: { id, userId: user.id },
    include: { marks: { orderBy: { day: "desc" }, take: 30 } },
  });
  if (!bottle) notFound();

  return (
    <>
      <PageIntro kicker={bottle.active ? "On the shelf" : "Inactive"} title={bottle.name} lede={bottle.place || "No place noted."} />
      <Flash saved={query.saved} error={query.error} />
      {bottle.note ? <p>{bottle.note}</p> : null}
      <AdviceLine />
      <p>
        <Link className="btn btn-ghost" href={`/bottles/${bottle.id}/edit`}>
          Edit name
        </Link>
      </p>
      <h2>Recent marks</h2>
      {bottle.marks.length === 0 ? <p>No marks yet.</p> : null}
      <table className="data">
        <thead>
          <tr>
            <th>Day</th>
            <th>Mark</th>
            <th>Note</th>
          </tr>
        </thead>
        <tbody>
          {bottle.marks.map((mark) => (
            <tr key={mark.id}>
              <td>
                <Link href={`/day?day=${mark.day}`}>{mark.day}</Link>
              </td>
              <td>
                <StatusPill status={mark.status} />
              </td>
              <td>{mark.note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Add a mark</h2>
      <MarkNoteForm bottles={[{ id: bottle.id, name: bottle.name }]} back={`/bottles/${bottle.id}`} day={todayKey()} />
      <form action={removeBottle} className="fields" style={{ marginTop: "1.5rem" }}>
        <input type="hidden" name="id" value={bottle.id} />
        <label className="checks">
          <span>
            <input type="checkbox" name="confirm" /> Remove this name and its marks
          </span>
        </label>
        <button className="btn btn-ghost" type="submit">
          Remove
        </button>
      </form>
    </>
  );
}
