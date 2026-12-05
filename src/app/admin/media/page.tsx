import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteMedia, saveMedia } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Media" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const assets = await prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } });
  return (
    <>
      <PageIntro kicker="Media" title="Files registered for the shelf." lede="Paths start with a slash and point at files in the public folder." />
      <Flash saved={query.saved} error={query.error} />
      <table className="data">
        <thead>
          <tr>
            <th>Name</th>
            <th>Path</th>
            <th>Type</th>
          </tr>
        </thead>
        <tbody>
          {assets.map((asset) => (
            <tr key={asset.id}>
              <td>{asset.name}</td>
              <td>{asset.path}</td>
              <td>{asset.mime}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {assets.map((asset) => (
        <form key={asset.id} action={saveMedia} className="fields glass card" style={{ marginTop: "1rem" }}>
          <input type="hidden" name="id" value={asset.id} />
          <label>
            Name
            <input name="name" defaultValue={asset.name} />
          </label>
          <label>
            Path
            <input name="path" defaultValue={asset.path} />
          </label>
          <label>
            MIME
            <input name="mime" defaultValue={asset.mime} />
          </label>
          <label>
            Note
            <input name="note" defaultValue={asset.note} />
          </label>
          <button className="btn" type="submit">
            Save {asset.name}
          </button>
        </form>
      ))}
      {assets.map((asset) => (
        <form key={`${asset.id}-delete`} action={deleteMedia}>
          <input type="hidden" name="id" value={asset.id} />
          <button className="btn btn-ghost" type="submit">
            Remove {asset.name}
          </button>
        </form>
      ))}
      <h2>Register a file</h2>
      <form action={saveMedia} className="fields">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Path
          <input name="path" required placeholder="/brand/bottle.svg" />
        </label>
        <label>
          MIME
          <input name="mime" defaultValue="image/svg+xml" />
        </label>
        <label>
          Note
          <input name="note" />
        </label>
        <button className="btn" type="submit">
          Add file
        </button>
      </form>
    </>
  );
}
