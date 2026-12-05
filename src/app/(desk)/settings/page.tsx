import { Flash, PageIntro } from "@/components/bits";
import { PasswordForm } from "@/components/forms";
import { listEnabled } from "@/lib/settings";
import { updatePreferences } from "@/server/account-actions";
import { requireUser } from "@/server/session";

export const metadata = { title: "Preferences" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const user = await requireUser();
  const query = await searchParams;
  const enabled = await listEnabled();
  return (
    <>
      <PageIntro
        kicker="Preferences"
        title="Notices and password."
        lede={enabled ? "listEnabled is on for this install." : "listEnabled is off for this install."}
      />
      <Flash saved={query.saved} />
      <form action={updatePreferences} className="fields">
        <label className="checks">
          <span>
            <input type="checkbox" name="notifyOnDay" defaultChecked={user.notifyOnDay} /> Send a notice when BOTTLE_DAY closes one of my days
          </span>
        </label>
        <button className="btn" type="submit">
          Save preference
        </button>
      </form>
      <h2>Password</h2>
      <PasswordForm />
    </>
  );
}
