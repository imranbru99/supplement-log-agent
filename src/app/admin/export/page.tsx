import { PageIntro } from "@/components/bits";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Office CSV" };

export default async function AdminExportPage() {
  await requirePermission("export.bottles");
  return (
    <>
      <PageIntro
        kicker="CSV"
        title="Every shelf."
        lede="These files include every person. A member download from their own desk stays limited to their rows."
      />
      <ul>
        <li>
          <a href="/api/bottles/export?scope=all">All names</a>
        </li>
        <li>
          <a href="/api/marks/export?scope=all">All marks</a>
        </li>
        <li>
          <a href="/api/marks/export?scope=all&status=taken">All taken marks</a>
        </li>
        <li>
          <a href="/api/marks/export?scope=all&status=skipped">All skipped marks</a>
        </li>
      </ul>
    </>
  );
}
