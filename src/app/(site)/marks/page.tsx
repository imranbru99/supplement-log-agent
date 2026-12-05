import { AdviceLine, PageIntro } from "@/components/bits";

export const metadata = { title: "Marks" };

export default function MarksPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Marks"
        title="Taken, skipped, or still open."
        lede="A mark belongs to one name and one calendar day. A second mark on the same day replaces the first."
      />
      <div className="grid-3">
        <article className="glass card">
          <h2>Taken</h2>
          <p>You marked that name for that day. The word is a record of what you entered.</p>
        </article>
        <article className="glass card">
          <h2>Skipped</h2>
          <p>You marked that the name was not taken that day. The shelf does not explain why.</p>
        </article>
        <article className="glass card">
          <h2>Open</h2>
          <p>No mark yet. Closing the day counts open names. It does not fill them in.</p>
        </article>
      </div>
      <AdviceLine />
    </article>
  );
}
