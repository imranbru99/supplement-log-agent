import Link from "next/link";
import { AdviceLine } from "@/components/bits";
import { prisma } from "@/lib/db";
import { publicBrand } from "@/lib/settings";

export default async function HomePage() {
  const [brand, quotes, plans] = await Promise.all([
    publicBrand(),
    prisma.testimonial.findMany({ where: { published: true }, orderBy: { sortOrder: "asc" }, take: 3 }),
    prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" }, take: 3 }),
  ]);

  return (
    <div className="wrap" style={{ paddingBottom: "2rem" }}>
      <section className="hero">
        <div>
          <p className="kicker">{brand.shelfName}</p>
          <h1>Names you already keep. A mark for the day.</h1>
          <p className="lede">
            {brand.companyName} is a glass shelf for supplement names you already take. Each day you mark a name taken or
            skipped. The shelf does not invent a product, an amount, or a schedule.
          </p>
          <AdviceLine />
          <p>
            <Link className="btn" href="/register">
              Open a shelf
            </Link>{" "}
            <Link className="btn btn-ghost" href="/how-it-works">
              See the day
            </Link>
          </p>
        </div>
        <div className="sample-stack" aria-label="Sample marks">
          <article className="glass slip">
            <p className="kicker">Sample · taken</p>
            <strong>Vitamin D</strong>
            <p>Kitchen cupboard · Taken</p>
            <p className="muted">A name already on a shelf. Not a suggestion to start it.</p>
          </article>
          <article className="glass slip">
            <p className="kicker">Sample · skipped</p>
            <strong>Fish oil</strong>
            <p>Travel pouch · Skipped</p>
            <p className="muted">Skipped means the mark for that day, nothing more.</p>
          </article>
        </div>
      </section>
      <section className="grid-3" style={{ marginTop: "1.5rem" }}>
        <article className="glass card">
          <h2>Names only</h2>
          <p>Type the name on the container and, if you want, where you keep it. There is no amount field.</p>
        </article>
        <article className="glass card">
          <h2>Two marks</h2>
          <p>Taken or skipped, for one calendar day. Clear the mark and the day is open again.</p>
        </article>
        <article className="glass card">
          <h2>A day close</h2>
          <p>BOTTLE_DAY counts the shelf when listEnabled is on. It writes a notice and leaves your marks as you set them.</p>
        </article>
      </section>
      <section style={{ marginTop: "2rem" }}>
        <h2>Plans</h2>
        <div className="grid-3">
          {plans.map((plan) => (
            <article key={plan.id} className="glass card">
              <h3>{plan.name}</h3>
              <p>
                {plan.price} <span className="muted">{plan.period}</span>
              </p>
              <p>{plan.description}</p>
            </article>
          ))}
        </div>
        <p>
          <Link href="/pricing">Compare plans</Link>
        </p>
      </section>
      <section style={{ marginTop: "2rem" }}>
        <h2>From the shelf</h2>
        <div className="grid-3">
          {quotes.map((quote) => (
            <blockquote key={quote.id} className="glass card">
              <p className="quote">“{quote.quote}”</p>
              <p className="muted">
                {quote.name}, {quote.role}
              </p>
            </blockquote>
          ))}
        </div>
      </section>
    </div>
  );
}
