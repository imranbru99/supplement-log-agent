import { notFound } from "next/navigation";
import { Flash, PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { can } from "@/lib/permissions";
import { deleteUser } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; error?: string }> };

export default async function UserDetailPage({ params, searchParams }: Props) {
  const actor = await requirePermission("users.read");
  const { id } = await params;
  const query = await searchParams;
  const person = await prisma.user.findUnique({ where: { id }, include: { role: true, _count: { select: { bottles: true, marks: true } } } });
  if (!person) notFound();
  const roles = await prisma.role.findMany({
    where: actor.role === "ADMIN" ? {} : { name: { not: "ADMIN" } },
    orderBy: { name: "asc" },
  });
  const writable = can(actor, "users.write") && (actor.role === "ADMIN" || person.role.name !== "ADMIN");
  return (
    <>
      <PageIntro
        kicker={person.role.name}
        title={person.name}
        lede={`${person.email} · ${person._count.bottles} bottles · ${person._count.marks} marks`}
      />
      <Flash saved={query.saved} error={query.error} />
      {writable ? <UserForm user={person} roles={roles} /> : <p>Staff cannot edit an admin account.</p>}
      {can(actor, "users.delete") ? (
        <form action={deleteUser} className="fields" style={{ marginTop: "1.5rem" }}>
          <input type="hidden" name="id" value={person.id} />
          <label className="checks">
            <span>
              <input type="checkbox" name="confirm" /> Delete this account, its bottles, and its marks
            </span>
          </label>
          <button className="btn btn-ghost" type="submit">
            Delete account
          </button>
        </form>
      ) : (
        <p>Staff cannot delete accounts.</p>
      )}
    </>
  );
}
