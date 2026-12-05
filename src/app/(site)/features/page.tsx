import { PageIntro } from "@/components/bits";

export const metadata = { title: "Features" };

const ITEMS = [
  ["Name list", "Each bottle is a name, a place, and a short note. Active names appear on the day board."],
  ["Day marks", "Taken and skipped are the only marks. One mark per name per day."],
  ["Week and calendar", "See a week as a grid or a month as glass tiles. Open a day to change marks."],
  ["Name cards", "Print the names and places. The cards do not include an amount."],
  ["CSV", "Download your marks or your name list. The office can download every shelf."],
  ["Roles", "Admin, staff, and member. Role edits and account deletion are admin-only."],
  ["BOTTLE_DAY", "A job counts taken, skipped, and still-open names for one person on one day."],
  ["listEnabled", "When the flag is off, the job records a skip and leaves marks unchanged."],
];

export default function FeaturesPage() {
  return (
    <article className="wrap" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Features"
        title="What the glass shelf actually does."
        lede="Every feature is about names you already take and the mark you put on a day."
      />
      <div className="grid-2">
        {ITEMS.map(([title, body]) => (
          <article key={title} className="glass card">
            <h2>{title}</h2>
            <p>{body}</p>
          </article>
        ))}
      </div>
    </article>
  );
}
