import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { BottleForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { prisma } from "@/lib/db";
import { requirePermission } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export default async function AdminEditBottlePage({ params }: Props) {
  await requirePermission("bottles.write.all");
  const { id } = await params;
  const [bottle, people] = await Promise.all([prisma.bottle.findUnique({ where: { id } }), activePeople()]);
  if (!bottle) notFound();
  return (
    <>
      <PageIntro kicker="Edit" title={bottle.name} lede="Move the name to another active person only if the shelf should change hands." />
      <BottleForm bottle={bottle} people={people} office />
    </>
  );
}
