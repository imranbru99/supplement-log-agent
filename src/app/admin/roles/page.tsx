import Link from "next/link";
import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { requireDesk } from "@/server/session";

export const metadata = { title: "Roles" };

export default async function RolesPage() {
  await requireDesk();
  const roles = await prisma.role.findMany({ include: { _count: { select: { permissions: true, users: true } } }, orderBy: { name: "asc" } });
  return (
    <>
      <PageIntro kicker="Roles" title="Admin, staff, and member." lede="Staff can read this list. Only an admin can change the permissions on a role." />
      <table className="data">
        <thead>
          <tr>
            <th>Role</th>
            <th>People</th>
            <th>Permissions</th>
          </tr>
        </thead>
        <tbody>
          {roles.map((role) => (
            <tr key={role.id}>
              <td>
                <Link href={`/admin/roles/${role.id}`}>{role.name}</Link>
              </td>
              <td>{role._count.users}</td>
              <td>{role._count.permissions}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
