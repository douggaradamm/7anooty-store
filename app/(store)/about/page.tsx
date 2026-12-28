import { ArrowUpRight } from "lucide-react";
import { getHomepageContent, getSettings } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [locale, settings, content] = await Promise.all([getLocale(), getSettings(), getHomepageContent()]);
  return (
    <main className="editorial-page page-wrap">
      <p className="eyebrow">7ANOOTY / OUR STORY</p>
      <h1>{content.about_title || t(locale, "aboutPageTitle")}</h1>
      {content.about_body ? <div className="editorial-copy">{content.about_body}</div> : <div className="editorial-empty"><span>✳</span><h2>{t(locale, "aboutEmpty")}</h2><p>{t(locale, "footerNote")}</p></div>}
      <div className="editorial-meta"><span>{settings.store_name}</span><span>{settings.city || "—"}</span><a href="/contact">{t(locale, "contact")}<ArrowUpRight size={15} /></a></div>
    </main>
  );
}
