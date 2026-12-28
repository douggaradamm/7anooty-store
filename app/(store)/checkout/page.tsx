import { getLocale } from "@/lib/i18n-server";
import { getSettings } from "@/lib/data";
import { t } from "@/lib/i18n";
import { CheckoutForm } from "@/components/checkout-form";

export default async function CheckoutPage() {
  const [locale, settings] = await Promise.all([getLocale(), getSettings()]);
  const deliveryFee = Number(settings.delivery_settings?.fee || 0);
  return (
    <main className="checkout-page page-wrap">
      <div className="page-intro cart-heading">
        <p className="eyebrow">7ANOOTY / CHECKOUT</p>
        <h1>{t(locale, "checkoutTitle")}</h1>
      </div>
      <CheckoutForm locale={locale} currency={settings.currency} deliveryFee={Number.isFinite(deliveryFee) ? deliveryFee : 0} />
    </main>
  );
}
