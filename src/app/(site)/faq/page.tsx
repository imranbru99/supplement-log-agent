import { AdviceLine, PageIntro } from "@/components/bits";

export const metadata = { title: "FAQ" };

const QUESTIONS = [
  ["Does Bottle List tell me what to take?", "No. You type names you already take. The desk stores them."],
  ["Is there an amount field?", "No. A bottle has a name, a place, and a note. Marks are taken or skipped."],
  ["What does skipped mean?", "You marked that name as not taken on that day. It is a record, not an instruction for tomorrow."],
  ["Who can delete an account?", "Only an admin. Staff can edit other office records and cannot edit roles."],
  ["What is listEnabled?", "A setting. When it is on, BOTTLE_DAY writes a day tally. When it is off, the job skips and leaves marks unchanged."],
  ["Can I export the list?", "Yes. Your shelf has a CSV of names and a CSV of marks. The office can export every shelf."],
];

export default function FaqPage() {
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro kicker="FAQ" title="Short answers." lede="The shelf is a list and a mark. The questions below stay inside that boundary." />
      {QUESTIONS.map(([question, answer]) => (
        <section key={question} className="glass card" style={{ marginBottom: "0.8rem" }}>
          <h2>{question}</h2>
          <p>{answer}</p>
        </section>
      ))}
      <AdviceLine />
    </article>
  );
}
