import { AdviceLine, PageIntro } from "@/components/bits";
import { listEnabled } from "@/lib/settings";
import { requireUser } from "@/server/session";

export const metadata = { title: "Shelf guide" };

export default async function GuidePage() {
  const user = await requireUser();
  const enabled = await listEnabled();
  return (
    <>
      <PageIntro
        kicker="Guide"
        title={`How ${user.name.split(" ")[0]} uses this shelf.`}
        lede="Add names you already take. Mark the day. Close the day when you want a count."
      />
      <ol>
        <li>Add a bottle with the name on the container and where you keep it.</li>
        <li>On Today, choose Taken or Skipped. Clear returns the name to open.</li>
        <li>The week and calendar read the same marks. They do not create new ones.</li>
        <li>Close this day on the day board to queue BOTTLE_DAY for yourself.</li>
        <li>The office processes the queue. Your preference controls whether a notice is sent.</li>
      </ol>
      <p>{enabled ? "listEnabled is on for this install." : "listEnabled is off for this install, so a closed day will be skipped."}</p>
      <AdviceLine />
    </>
  );
}
