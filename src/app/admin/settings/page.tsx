import { Flash, PageIntro } from "@/components/bits";
import { publicBrand, listEnabled } from "@/lib/settings";
import { saveSettings } from "@/server/admin-actions";
import { requirePermission } from "@/server/session";

export const metadata = { title: "Settings" };

export default async function SettingsAdminPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requirePermission("settings.write");
  const query = await searchParams;
  const [brand, enabled] = await Promise.all([publicBrand(), listEnabled()]);
  return (
    <>
      <PageIntro
        kicker="Settings"
        title="Install name and listEnabled."
        lede="When listEnabled is off, BOTTLE_DAY finishes as a skip and does not write a notice."
      />
      <Flash saved={query.saved} error={query.error} />
      <form action={saveSettings} className="fields">
        <label>
          Company name
          <input name="companyName" defaultValue={brand.companyName} />
        </label>
        <label>
          Support email
          <input name="supportEmail" type="email" defaultValue={brand.supportEmail} />
        </label>
        <label>
          Shelf name
          <input name="shelfName" defaultValue={brand.shelfName} />
        </label>
        <label className="checks">
          <span>
            <input type="checkbox" name="listEnabled" defaultChecked={enabled} /> listEnabled
          </span>
        </label>
        <button className="btn" type="submit">
          Save settings
        </button>
      </form>
    </>
  );
}
