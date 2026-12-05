import { PageIntro } from "@/components/bits";
import { PrintButton } from "@/components/print-button";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

export const metadata = { title: "Name cards" };

export default async function LabelsPage() {
  const user = await requireUser();
  const bottles = await prisma.bottle.findMany({
    where: { userId: user.id, active: true },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageIntro
        kicker="Name cards"
        title="Print the names, not an amount."
        lede="Each card is the name and the place you stored. The advice line stays off the printed card."
      />
      <p className="no-print">
        <PrintButton />
      </p>
      <div className="label-sheet">
        {bottles.map((bottle) => (
          <article key={bottle.id} className="glass name-card">
            <p className="kicker">Bottle List</p>
            <h2>{bottle.name}</h2>
            <p>{bottle.place || "Place not noted"}</p>
          </article>
        ))}
      </div>
      {bottles.length === 0 ? <p>Add a name before printing cards.</p> : null}
    </>
  );
}
