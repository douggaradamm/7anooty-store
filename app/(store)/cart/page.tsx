import { getLocale } from "@/lib/i18n-server";
import { getSettings } from "@/lib/data";
import { t } from "@/lib/i18n";
import { CartPageClient } from "@/components/cart-page-client";

export default async function CartPage() {
  const [locale, settings] = await Promise.all([getLocale(), getSettings()]);
  return (
    <main className="cart-page page-wrap">
      <div className="page-intro cart-heading">
        <p className="eyebrow">7ANOOTY / BAG</p>
        <h1>{t(locale, "cartTitle")}</h1>
      </div>
      <CartPageClient locale={locale} currency={settings.currency} />
    </main>
  );
}
