import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { saveRole } from "@/server/admin-actions";
import { requireDesk } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function RoleDetailPage({ params, searchParams }: Props) {
  const actor = await requireDesk();
  const { id } = await params;
  const query = await searchParams;
  const role = await prisma.role.findUnique({
    where: { id },
    include: { permissions: true },
  });
  if (!role) notFound();
  const permissions = await prisma.permission.findMany({ orderBy: { key: "asc" } });
  const held = new Set(role.permissions.map((row) => row.permissionId));
  const editable = can(actor, "roles.write");
  return (
    <>
      <PageIntro kicker="Role" title={role.name} lede={role.description} />
      <Flash saved={query.saved} error={query.error} />
      {editable ? (
        <form action={saveRole} className="fields">
          <input type="hidden" name="id" value={role.id} />
          <label>
            Description
            <textarea name="description" defaultValue={role.description} required />
          </label>
          <fieldset className="checks">
            <legend>Permissions</legend>
            {permissions.map((permission) => (
              <label key={permission.id}>
                <input type="checkbox" name="permissionId" value={permission.id} defaultChecked={held.has(permission.id)} />
                <span>
                  {permission.key} — {permission.description}
                </span>
              </label>
            ))}
          </fieldset>
          <button className="btn" type="submit">
            Save role
          </button>
        </form>
      ) : (
        <>
          <p>Staff cannot edit roles.</p>
          <ul>
            {permissions
              .filter((permission) => held.has(permission.id))
              .map((permission) => (
                <li key={permission.id}>
                  {permission.key} — {permission.name}
                </li>
              ))}
          </ul>
        </>
      )}
    </>
  );
}
