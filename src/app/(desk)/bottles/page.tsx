import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Bottles" };

export default async function BottlesPage({ searchParams }: { searchParams: Promise<{ q?: string; saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const q = (query.q || "").trim();
  const bottles = await prisma.bottle.findMany({
    where: {
      userId: user.id,
      ...(q ? { name: { contains: q } } : {}),
    },
    orderBy: [{ active: "desc" }, { name: "asc" }],
  });

  return (
    <>
      <PageIntro kicker="Bottles" title="Names on your shelf." lede="Search matches the name you typed. Inactive names stay here and leave the day board." />
      <Flash saved={query.saved} />
      <form className="filters" action="/bottles">
        <label>
          Search names
          <input name="q" defaultValue={q} />
        </label>
        <button className="btn" type="submit">
          Search
        </button>
        <Link className="btn btn-ghost" href="/bottles/new">
          Add a name
        </Link>
      </form>
      <table className="data">
        <thead>
          <tr>
            <th>Name</th>
            <th>Place</th>
            <th>On the shelf</th>
          </tr>
        </thead>
        <tbody>
          {bottles.map((bottle) => (
            <tr key={bottle.id}>
              <td>
                <Link href={`/bottles/${bottle.id}`}>{bottle.name}</Link>
              </td>
              <td>{bottle.place || "—"}</td>
              <td>{bottle.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {bottles.length === 0 ? <p>No names match this shelf yet.</p> : null}
    </>
  );
}
