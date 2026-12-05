import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "All bottles" };

export default async function AdminBottlesPage({ searchParams }: { searchParams: Promise<{ q?: string; saved?: string }> }) {
  await requirePermission("bottles.read.all");
  const query = await searchParams;
  const q = (query.q || "").trim();
  const bottles = await prisma.bottle.findMany({
    where: q ? { name: { contains: q } } : {},
    include: { user: true },
    orderBy: [{ user: { name: "asc" } }, { name: "asc" }],
  });
  return (
    <>
      <PageIntro kicker="Bottles" title="Names across shelves." lede="Staff can edit any shelf. Deleting an account is still admin-only." />
      <Flash saved={query.saved} />
      <form className="filters" action="/admin/bottles">
        <label>
          Search names
          <input name="q" defaultValue={q} />
        </label>
        <button className="btn" type="submit">
          Search
        </button>
        <Link className="btn btn-ghost" href="/admin/bottles/new">
          Add a name
        </Link>
      </form>
      <table className="data">
        <thead>
          <tr>
            <th>Name</th>
            <th>Person</th>
            <th>Place</th>
            <th>Active</th>
          </tr>
        </thead>
        <tbody>
          {bottles.map((bottle) => (
            <tr key={bottle.id}>
              <td>
                <Link href={`/admin/bottles/${bottle.id}`}>{bottle.name}</Link>
              </td>
              <td>{bottle.user.name}</td>
              <td>{bottle.place || "—"}</td>
              <td>{bottle.active ? "Yes" : "No"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
