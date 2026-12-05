import { PageIntro } from "@/components/bits";

export const metadata = { title: "Access" };

export default function AccessPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Access"
        title="The shelf should be readable."
        lede="Glass green on white is the default. Night glass is a darker green for low light."
      />
      <ul>
        <li>A skip link jumps to the main content.</li>
        <li>Buttons and links show a visible focus ring.</li>
        <li>Taken and skipped are words, not color alone.</li>
        <li>Motion is reduced when the system asks for it.</li>
        <li>Name cards can be printed without the side navigation.</li>
      </ul>
      <p>If a control is hard to use, write through the contact page and name the screen.</p>
    </article>
  );
}
