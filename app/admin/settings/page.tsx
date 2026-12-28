import { AdminShell } from "@/components/admin-shell";
import { SettingsEditor } from "@/components/admin-forms";
import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [{ user }, locale, settings] = await Promise.all([requireAdmin(), getLocale(), getSettings()]);
  return (
    <AdminShell locale={locale} active="settings" title={t(locale, "settings")} email={user.email || ""}>
      <div className="admin-page-heading"><div><p className="eyebrow">STORE / CONFIGURATION</p><h1>{t(locale, "settings")}</h1><p>Store identity and operational details used across 7anooty.</p></div></div>
      <div className="admin-panel editor-panel settings-editor-panel"><SettingsEditor settings={settings} locale={locale} /></div>
    </AdminShell>
  );
}
