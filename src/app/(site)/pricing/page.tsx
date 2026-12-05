import { PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";

export const metadata = { title: "Plans" };

export default async function PricingPage() {
  const plans = await prisma.pricingPlan.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Plans"
        title="Software plans for the shelf."
        lede="These prices are for the Bottle List desk. They are not prices for supplements."
      />
      <div className="grid-3">
        {plans.map((plan) => (
          <article key={plan.id} className="glass card">
            <h2>{plan.name}</h2>
            <p>
              <strong>{plan.price}</strong> <span className="muted">{plan.period}</span>
            </p>
            <p>{plan.description}</p>
            <ul>
              {plan.features.split("|").map((feature) => (
                <li key={feature}>{feature}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </article>
  );
}
