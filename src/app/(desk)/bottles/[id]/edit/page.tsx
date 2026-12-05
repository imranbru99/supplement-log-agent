import { notFound } from "next/navigation";
import { PageIntro } from "@/components/bits";
import { BottleForm } from "@/components/forms";
import { prisma } from "@/lib/db";
import { requireUser } from "@/server/session";

type Props = { params: Promise<{ id: string }> };

export default async function EditBottlePage({ params }: Props) {
  const user = await requireUser();
  const { id } = await params;
  const bottle = await prisma.bottle.findFirst({ where: { id, userId: user.id } });
  if (!bottle) notFound();
  return (
    <>
      <PageIntro kicker="Edit" title={bottle.name} lede="Change the name, the place, or whether it stays on the day board." />
      <BottleForm bottle={bottle} people={[]} />
    </>
  );
}
