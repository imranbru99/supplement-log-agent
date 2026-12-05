import { AdviceLine, PageIntro } from "@/components/bits";

export const metadata = { title: "Disclaimer" };

export default function DisclaimerPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Disclaimer"
        title="A list you already have."
        lede="Bottle List does not recommend a product, an amount, or a change to the names on your shelf."
      />
      <p>
        Taken means you marked the name for that day. Skipped means you marked that you did not. Open means there is no
        mark yet. None of those states is a suggestion about tomorrow.
      </p>
      <AdviceLine />
    </article>
  );
}
