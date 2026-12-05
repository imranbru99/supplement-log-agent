import { PageIntro } from "@/components/bits";
import { BottleForm } from "@/components/forms";
import { activePeople } from "@/lib/access";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Add a bottle" };

export default async function AdminNewBottlePage() {
  await requirePermission("bottles.write.all");
  const people = await activePeople();
  return (
    <>
      <PageIntro kicker="Add a name" title="Put a name on someone’s shelf." lede="Use the words they already keep. Do not invent an amount." />
      <BottleForm people={people} office />
    </>
  );
}
