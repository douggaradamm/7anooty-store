import { ArrowUpRight, Clock3, Mail, MapPin, Phone } from "lucide-react";
import { getSettings } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { ContactForm } from "@/components/public-forms";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [locale, settings] = await Promise.all([getLocale(), getSettings()]);
  const hours = Object.entries(settings.opening_hours || {});
  const whatsapp = settings.whatsapp_number?.replace(/[^0-9]/g, "");
  return (
    <main className="contact-page page-wrap">
      <div className="page-intro contact-page-intro">
        <p className="eyebrow">7ANOOTY / CONTACT</p>
        <h1>{t(locale, "contactPageTitle")}</h1>
        <p>{t(locale, "contactBody")}</p>
      </div>
      <div className="contact-page-grid">
        <div className="contact-details">
          <h2>{t(locale, "storeDetails")}</h2>
          {settings.contact_email && <a href={"mailto:" + settings.contact_email}><Mail size={17} /><span>{settings.contact_email}</span><ArrowUpRight size={14} /></a>}
          {settings.contact_phone && <a href={"tel:" + settings.contact_phone}><Phone size={17} /><span>{settings.contact_phone}</span><ArrowUpRight size={14} /></a>}
          {whatsapp && <a href={"https://wa.me/" + whatsapp} target="_blank" rel="noreferrer"><Phone size={17} /><span>WhatsApp</span><ArrowUpRight size={14} /></a>}
          {(settings.address || settings.city) && <div><MapPin size={17} /><span>{[settings.address, settings.city].filter(Boolean).join(", ")}</span></div>}
          {hours.map(([day, value]) => <div key={day}><Clock3 size={17} /><span>{day}: {value}</span></div>)}
          {!settings.contact_email && !settings.contact_phone && !settings.address && !hours.length && <p className="form-hint">{t(locale, "addDetails")}</p>}
          <div className="map-placeholder contact-map"><MapPin size={18} /><span>Store location map</span><span className="map-grid"></span></div>
        </div>
        <ContactForm locale={locale} />
      </div>
    </main>
  );
}
