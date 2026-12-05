import Link from "next/link";
import { notFound } from "next/navigation";
import { AdviceLine, Flash, PageIntro, StatusPill } from "@/components/bits";
import { MarkNoteForm } from "@/components/mark-buttons";
import { prisma } from "@/lib/db";
import { todayKey } from "@/lib/format";
import { removeBottle } from "@/server/bottle-actions";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function AdminBottlePage({ params, searchParams }: Props) {
  await requirePermission("bottles.read.all");
  const { id } = await params;
  const query = await searchParams;
  const bottle = await prisma.bottle.findUnique({
    where: { id },
    include: { user: true, marks: { orderBy: { day: "desc" }, take: 40 } },
  });
  if (!bottle) notFound();
  return (
    <>
      <PageIntro kicker={bottle.user.email} title={bottle.name} lede={bottle.place || "No place noted."} />
      <Flash saved={query.saved} error={query.error} />
      {bottle.note ? <p>{bottle.note}</p> : null}
      <AdviceLine />
      <p>
        <Link className="btn btn-ghost" href={`/admin/bottles/${bottle.id}/edit`}>
          Edit
        </Link>
      </p>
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
              <td>{mark.day}</td>
              <td>
                <StatusPill status={mark.status} />
              </td>
              <td>{mark.note || "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <h2>Add a mark</h2>
      <MarkNoteForm bottles={[{ id: bottle.id, name: bottle.name }]} back={`/admin/bottles/${bottle.id}`} day={todayKey()} />
      <form action={removeBottle} className="fields" style={{ marginTop: "1.5rem" }}>
        <input type="hidden" name="id" value={bottle.id} />
        <input type="hidden" name="office" value="1" />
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
