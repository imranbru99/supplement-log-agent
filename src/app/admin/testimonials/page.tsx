import { Flash, PageIntro } from "@/components/bits";
import { prisma } from "@/lib/db";
import { deleteTestimonial, saveTestimonial } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Quotes" };

export default async function TestimonialsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("content.write");
  const query = await searchParams;
  const quotes = await prisma.testimonial.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <PageIntro kicker="Quotes" title="Lines on the home page." lede="Keep them about the list. Do not claim a health result." />
      <Flash saved={query.saved} error={query.error} />
      {quotes.map((quote) => (
        <form key={quote.id} action={saveTestimonial} className="fields glass card" style={{ marginBottom: "1rem" }}>
          <input type="hidden" name="id" value={quote.id} />
          <label>
            Name
            <input name="name" defaultValue={quote.name} />
          </label>
          <label>
            Role
            <input name="role" defaultValue={quote.role} />
          </label>
          <label>
            Quote
            <textarea name="quote" defaultValue={quote.quote} />
          </label>
          <label>
            Sort
            <input name="sortOrder" type="number" defaultValue={quote.sortOrder} />
          </label>
          <label className="checks">
            <span>
              <input type="checkbox" name="published" defaultChecked={quote.published} /> Published
            </span>
          </label>
          <button className="btn" type="submit">
            Save quote
          </button>
        </form>
      ))}
      {quotes.map((quote) => (
        <form key={`${quote.id}-delete`} action={deleteTestimonial}>
          <input type="hidden" name="id" value={quote.id} />
          <button className="btn btn-ghost" type="submit">
            Remove {quote.name}
          </button>
        </form>
      ))}
      <h2>New quote</h2>
      <form action={saveTestimonial} className="fields">
        <label>
          Name
          <input name="name" required />
        </label>
        <label>
          Role
          <input name="role" />
        </label>
        <label>
          Quote
          <textarea name="quote" required />
        </label>
        <label>
          Sort
          <input name="sortOrder" type="number" defaultValue={quotes.length + 1} />
        </label>
        <label className="checks">
          <span>
            <input type="checkbox" name="published" defaultChecked /> Published
          </span>
        </label>
        <button className="btn" type="submit">
          Add quote
        </button>
      </form>
    </>
  );
}
