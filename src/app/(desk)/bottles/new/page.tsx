import { AdviceLine, PageIntro } from "@/components/bits";
import { BottleForm } from "@/components/forms";
import { requireUser } from "@/server/session";

export const metadata = { title: "Add a name" };

export default async function NewBottlePage() {
  await requireUser();
  return (
    <>
      <PageIntro kicker="Add a name" title="Write a name you already take." lede="Place and note are optional. Leave amounts off the shelf." />
      <AdviceLine />
      <BottleForm people={[]} />
    </>
  );
}
