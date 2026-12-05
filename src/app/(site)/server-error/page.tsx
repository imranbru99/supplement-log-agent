import Link from "next/link";
import { PageIntro } from "@/components/bits";

export const metadata = { title: "If a page fails" };

export default function ServerErrorPage() {
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="If a page fails"
        title="The shelf shows this note instead of a numeric error page."
        lede="A failed render stays on an application page. There is no /500 route."
      />
      <p>Try the page again. If it still fails, the reference on the error view is enough for the office to look up the audit.</p>
      <p>
        <Link className="btn" href="/">
          Back to the shelf
        </Link>
      </p>
    </article>
  );
}
