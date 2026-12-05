import { PageIntro } from "@/components/bits";
import { requireUser } from "@/server/session";

export const metadata = { title: "CSV" };

export default async function ExportPage() {
  await requireUser();
  return (
    <>
      <PageIntro
        kicker="CSV"
        title="Download your shelf."
        lede="Names and marks export as separate files. The mark file includes the day, the status, and the bottle name."
      />
      <ul>
        <li>
          <a href="/api/bottles/export">Name list</a>
        </li>
        <li>
          <a href="/api/marks/export">All marks</a>
        </li>
        <li>
          <a href="/api/marks/export?status=taken">Taken marks</a>
        </li>
        <li>
          <a href="/api/marks/export?status=skipped">Skipped marks</a>
        </li>
      </ul>
    </>
  );
}
