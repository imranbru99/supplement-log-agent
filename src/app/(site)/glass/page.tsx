import { PageIntro } from "@/components/bits";

export const metadata = { title: "Glass" };

export default function GlassPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Glass"
        title="White paper, green glass."
        lede="The desk is meant to look like a cabinet door: white light, a green edge, and cards you can see through."
      />
      <p>
        Night glass keeps the same words on a deep green ground. The taken pill stays green. The skipped pill stays an amber
        word so the two marks are not confused with an alert.
      </p>
      <p>
        The day board, the week grid, and the printable name cards use the same glass panels. Printing hides the navigation
        so the page is the names and the places.
      </p>
    </article>
  );
}
