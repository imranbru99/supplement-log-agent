import { AdviceLine, PageIntro } from "@/components/bits";
import { publicBrand } from "@/lib/settings";

export const metadata = { title: "About" };

export default async function AboutPage() {
  const brand = await publicBrand();
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="About"
        title={`${brand.companyName} is a shelf, not a plan.`}
        lede="People already have containers at home. This desk remembers the names and whether a day was marked taken or skipped."
      />
      <p>
        {brand.shelfName} is the name of this install. The software was written so a household can keep one list before a
        conversation with a clinician or a pharmacist. It does not choose names for you.
      </p>
      <p>
        Staff can help with accounts, the journal, and the day-close queue. Staff cannot edit roles and cannot delete
        accounts. Those two actions stay with an admin.
      </p>
      <AdviceLine />
      <p>
        Software contact: Imran Ahmed, <a href="mailto:me@imrandev.bd">me@imrandev.bd</a>,{" "}
        <a href="https://github.com/imranbru99">github.com/imranbru99</a>. Shelf mail for this install is {brand.supportEmail}.
      </p>
    </article>
  );
}
