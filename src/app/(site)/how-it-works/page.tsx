import { AdviceLine, PageIntro } from "@/components/bits";

export const metadata = { title: "How it works" };

export default function HowPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="How it works"
        title="Four steps, then the day is yours."
        lede="Nothing in this sequence picks a product or fills in an amount."
      />
      <ol>
        <li>Open a shelf and type the names you already take.</li>
        <li>Each day, mark a name taken or skipped. Leave it open if you have not decided.</li>
        <li>Close the day when you want a tally. That queues BOTTLE_DAY.</li>
        <li>The office runs the queue. If listEnabled is on, you get a notice with the counts.</li>
      </ol>
      <p>The notice repeats the same sentence you see on every shelf page.</p>
      <AdviceLine />
    </article>
  );
}
