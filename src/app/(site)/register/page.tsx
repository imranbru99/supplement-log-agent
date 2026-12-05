import Link from "next/link";
import { AdviceLine, PageIntro } from "@/components/bits";
import { RegisterForm } from "@/components/forms";

export const metadata = { title: "Open a shelf" };

export default function RegisterPage() {
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Register"
        title="Start with an empty shelf."
        lede="A new account is a member shelf. You add names yourself. The office does not pre-fill products."
      />
      <RegisterForm />
      <AdviceLine />
      <p>
        Already have a shelf? <Link href="/login">Sign in</Link>
      </p>
    </article>
  );
}
