import { PageIntro } from "@/components/bits";

export const metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <article className="wrap prose" style={{ padding: "2rem 0 3rem" }}>
      <PageIntro
        kicker="Privacy"
        title="What this install stores."
        lede="Bottle List keeps the account, the names, the places, the notes, the day marks, notices, and an audit trail."
      />
      <p>
        Passwords are stored as bcrypt hashes. The session is a signed cookie named bottlelist_session. The database on this
        demo is a local SQLite file.
      </p>
      <p>
        Contact messages include the name, email, subject, and text you send. An admin can remove a message. Deleting an
        account removes that person’s bottles, marks, and notices. Audit rows stay, with the actor cleared.
      </p>
      <p>The shelf does not sell the list and it does not add names you did not type.</p>
    </article>
  );
}
