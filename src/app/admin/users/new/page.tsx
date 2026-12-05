import { PageIntro } from "@/components/bits";
import { UserForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

export const metadata = { title: "New account" };

export default async function NewUserPage() {
  const actor = await requirePermission("users.write");
  const roles = await prisma.role.findMany({
    where: actor.role === "ADMIN" ? {} : { name: { not: "ADMIN" } },
    orderBy: { name: "asc" },
  });
  return (
    <>
      <PageIntro kicker="People" title="Open an account." lede="Staff cannot assign the admin role." />
      <UserForm roles={roles} />
    </>
  );
}
