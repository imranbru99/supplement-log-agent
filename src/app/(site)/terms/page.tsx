import { AdviceLine, PageIntro } from "@/components/bits";

export const metadata = { title: "Terms" };

export default function TermsPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Terms"
        title="Use the shelf as a list."
        lede="Bottle List is software for names and day marks. It is not a clinic, a pharmacy, or a product catalog."
      />
      <p>
        You are responsible for the names you type. The desk will store them as written. Staff may view shelves when their
        role allows it. Only an admin may delete an account or change role permissions.
      </p>
      <p>Plans on the pricing page are for the software. They are not an offer to sell a supplement.</p>
      <AdviceLine />
    </article>
  );
}
