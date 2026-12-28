import Link from "next/link";
import { ArrowUpRight, Instagram, MapPin } from "lucide-react";
import { getSettings, formatMoney } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export async function SiteFooter() {
  const [settings, locale] = await Promise.all([getSettings(), getLocale()]);
  const socials = Object.entries(settings.social_links || {}).filter(([, value]) => typeof value === "string" && value);
  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div>
          <Link href="/" className="footer-brand">{settings.store_name}<span>®</span></Link>
          <p>{t(locale, "footerNote")}</p>
        </div>
        <div className="footer-links">
          <Link href="/shop">{t(locale, "shop")}</Link>
          <Link href="/about">{t(locale, "about")}</Link>
          <Link href="/contact">{t(locale, "contact")}</Link>
          <Link href="/admin/login">{t(locale, "admin")} <ArrowUpRight size={13} /></Link>
        </div>
        <div className="footer-contact">
          {settings.city || settings.address
            ? <span><MapPin size={15} />{[settings.address, settings.city].filter(Boolean).join(", ")}</span>
            : <span className="muted">{t(locale, "addDetails")}</span>}
          {settings.contact_email && <a href={"mailto:" + settings.contact_email}>{settings.contact_email}</a>}
          {settings.contact_phone && <a href={"tel:" + settings.contact_phone}>{settings.contact_phone}</a>}
          {socials.length > 0 && (
            <div className="social-links">
              {socials.map(([name, url]) => <a key={name} href={String(url)} target="_blank" rel="noreferrer">{name} <ArrowUpRight size={13} /></a>)}
            </div>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {settings.store_name}</span>
        <span>{settings.currency} · {formatMoney(0, settings.currency, locale).replace(/[0-9.,\s]/g, "")}</span>
        <Link href="/admin/login">Store management <ArrowUpRight size={13} /></Link>
      </div>
    </footer>
  );
}
