import Link from "next/link";
import { ArrowUpRight, LayoutDashboard, Menu } from "lucide-react";
import { getSettings } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { CartCount } from "@/components/cart-count";

export async function SiteHeader() {
  const [settings, locale] = await Promise.all([getSettings(), getLocale()]);
  return (
    <header className="site-header">
      <Link href="/" className="brand-lockup" aria-label={settings.store_name + " home"}>
        {settings.logo_url ? (
          <span className="brand-logo header-brand-mark"><img src={settings.logo_url} alt="" /></span>
        ) : (
          <span className="brand-logo header-brand-mark"><img src="/brand-7-neon.png" alt="" /></span>
        )}
        <span>{settings.store_name}</span>
      </Link>
      <nav className="main-nav" aria-label="Main navigation">
        <Link href="/">{t(locale, "home")}</Link>
        <Link href="/shop">{t(locale, "shop")}</Link>
        <Link href="/about">{t(locale, "about")}</Link>
        <Link href="/contact">{t(locale, "contact")}</Link>
      </nav>
      <div className="header-actions">
        <LocaleSwitcher locale={locale} />
        <CartCount label={t(locale, "cart")} />
        <Link className="admin-quick-link" href="/admin" aria-label={t(locale, "admin")}>
          <LayoutDashboard size={15} /><span>{t(locale, "admin")}</span>
        </Link>
        <Link className="button button-dark header-cta" href="/shop">
          {t(locale, "browse")} <ArrowUpRight size={15} />
        </Link>
        <details className="mobile-menu">
          <summary aria-label="Open navigation"><Menu size={20} /></summary>
          <nav>
            <Link href="/">{t(locale, "home")}</Link>
            <Link href="/shop">{t(locale, "shop")}</Link>
            <Link href="/about">{t(locale, "about")}</Link>
            <Link href="/contact">{t(locale, "contact")}</Link>
            <Link href="/cart">{t(locale, "cart")}</Link>
            <Link href="/admin">{t(locale, "admin")}</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
