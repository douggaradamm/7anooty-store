import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { MaintenancePage } from "@/components/maintenance-page";
import { getAdminSession } from "@/lib/auth";
import { getSettings } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";

export default async function StoreLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [settings, session, locale] = await Promise.all([getSettings(), getAdminSession(), getLocale()]);
  if (settings.maintenance_mode && session?.role !== "admin") {
    return <MaintenancePage locale={locale} storeName={settings.store_name} />;
  }
  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}

