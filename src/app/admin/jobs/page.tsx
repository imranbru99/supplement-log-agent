import Link from "next/link";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { formatWhen, todayKey } from "@/lib/format";
import { enqueueDay, processJobs } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Jobs" };

export default async function JobsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string; processed?: string; completed?: string; failed?: string }>;
}) {
  await requirePermission("jobs.read");
  const query = await searchParams;
  const [jobs, people] = await Promise.all([
    prisma.job.findMany({ orderBy: { createdAt: "desc" }, take: 40, include: { createdBy: true } }),
    prisma.user.findMany({ where: { active: true }, orderBy: { name: "asc" } }),
  ]);
  const saved =
    query.processed != null
      ? `Processed ${query.processed}, completed ${query.completed}, failed ${query.failed}.`
      : query.saved;
  return (
    <>
      <PageIntro
        kicker="Jobs"
        title="BOTTLE_DAY"
        lede="The only job type counts taken, skipped, and still-open names for one person on one day. If listEnabled is off, the job completes with a skip and leaves marks unchanged."
      />
      <Flash saved={saved} error={query.error} />
      <form action={enqueueDay} className="fields">
        <label>
          Person
          <select name="userId">
            {people.map((person) => (
              <option key={person.id} value={person.id}>
                {person.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          Day
          <input name="day" type="date" defaultValue={todayKey()} required />
        </label>
        <button className="btn" type="submit">
          Enqueue BOTTLE_DAY
        </button>
      </form>
      <form action={processJobs} style={{ margin: "1rem 0" }}>
        <button className="btn btn-ghost" type="submit">
          Process due jobs
        </button>
      </form>
      <table className="data">
        <thead>
          <tr>
            <th>When</th>
            <th>Type</th>
            <th>Status</th>
            <th>By</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id}>
              <td>
                <Link href={`/admin/jobs/${job.id}`}>{formatWhen(job.createdAt)}</Link>
              </td>
              <td>{job.type}</td>
              <td>{job.status}</td>
              <td>{job.createdBy?.name ?? "—"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
