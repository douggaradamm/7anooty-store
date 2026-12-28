import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowRight, ArrowUpRight, Clock3, MapPin } from "lucide-react";
import { getCategories, getHomepageContent, getProducts, getSettings, getTestimonials } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";
import { NewsletterForm, ContactForm } from "@/components/public-forms";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [locale, settings, content, categories, productsResult, testimonials] = await Promise.all([
    getLocale(),
    getSettings(),
    getHomepageContent(),
    getCategories(true),
    getProducts({ featuredOnly: true, pageSize: 4 }),
    getTestimonials(true),
  ]);
  const products = productsResult.products;
  const contactRows = [
    { label: t(locale, "address"), value: [settings.address, settings.city].filter(Boolean).join(", "), icon: MapPin },
    { label: t(locale, "hours"), value: Object.entries(settings.opening_hours || {}).map(([day, hours]) => day + ": " + hours).join(" · "), icon: Clock3 },
  ].filter((row) => row.value);
  return (
    <main>
      <section className="home-hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-mark"></span>7ANOOTY <span className="eyebrow-divider">/</span> LOCAL STORE</div>
          <h1>{content.hero_title || "Welcome to " + settings.store_name}</h1>
          <p>{content.hero_subtitle || t(locale, "emptyStoreBody")}</p>
          <div className="hero-actions">
            <Link className="button button-dark" href="/shop">{content.hero_cta_label || t(locale, "browse")}<ArrowUpRight size={16} /></Link>
            <Link className="hero-secondary-link" href="/about">{t(locale, "about")}<ArrowRight size={15} /></Link>
          </div>
          <div className="hero-footnote"><span className="availability-dot"></span><span>{t(locale, "storeDetails")}</span></div>
        </div>
        <div className={"hero-image " + (!content.hero_image_url ? "is-empty" : "")}>
          {content.hero_image_url ? (
            <Image src={content.hero_image_url} alt={settings.store_name + " store banner"} fill priority sizes="(max-width: 800px) 100vw, 52vw" />
          ) : (
            <div className="hero-image-placeholder">
              <div className="placeholder-sun"></div>
              <div className="placeholder-frame"></div>
              <span>YOUR STORE IMAGE</span>
              <small>Add a hero image from the admin dashboard</small>
            </div>
          )}
          <div className="hero-image-tag"><span>01</span><i></i><span>7ANOOTY</span></div>
          <a className="hero-down" href="#discover" aria-label="Scroll to discover"><ArrowDown size={17} /></a>
        </div>
        <div className="hero-side-note">A STORE TO COME BACK TO <span>✳</span></div>
      </section>

      <section className="section-block category-section" id="discover">
        <div className="section-heading">
          <div><p className="eyebrow">01 / DISCOVER</p><h2>{t(locale, "featuredCategories")}</h2></div>
          <Link className="text-link" href="/shop">{t(locale, "viewAll")}<ArrowUpRight size={15} /></Link>
        </div>
        {categories.length ? (
          <div className="category-grid">
            {categories.map((category, index) => (
              <Link className={"category-card category-tone-" + (index % 4)} href={"/shop?category=" + category.id} key={category.id}>
                <div className="category-image">
                  {category.image_url ? <Image src={category.image_url} alt={category.name} fill sizes="(max-width: 700px) 50vw, 25vw" /> : <div className="category-placeholder"><span>{String(index + 1).padStart(2, "0")}</span></div>}
                  <span className="category-arrow"><ArrowUpRight size={18} /></span>
                </div>
                <div className="category-title"><h3>{category.name}</h3><span>{category.description || t(locale, "shop")}</span></div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="section-empty">
            <div className="empty-line"></div>
            <EmptyState title={t(locale, "noCategories")} body={t(locale, "emptyStoreBody")} action={t(locale, "browse")} href="/shop" />
          </div>
        )}
      </section>

      <section className="section-block featured-section">
        <div className="section-heading">
          <div><p className="eyebrow">02 / THE EDIT</p><h2>{t(locale, "featuredProducts")}</h2></div>
          <Link className="text-link" href="/shop">{t(locale, "viewAll")}<ArrowUpRight size={15} /></Link>
        </div>
        {products.length ? <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} locale={locale} currency={settings.currency} />)}</div> :
          <div className="product-empty-panel">
            <span className="empty-spark">✳</span>
            <div><h3>{t(locale, "emptyStoreTitle")}</h3><p>{t(locale, "noFeaturedProducts")}</p></div>
            <Link className="button button-outline" href="/shop">{t(locale, "shop")}<ArrowUpRight size={15} /></Link>
          </div>}
      </section>

      <section className="promo-section">
        {content.banners?.length ? content.banners.map((banner, index) => (
          <article className="promo-banner" key={index}>
            {banner.image_url && <Image src={banner.image_url} alt="" fill sizes="100vw" />}
            <div className="promo-overlay"></div>
            <div className="promo-content"><p className="eyebrow">03 / UPDATE</p><h2>{banner.title}</h2>{banner.body && <p>{banner.body}</p>}{banner.href && <Link className="button button-light" href={banner.href}>{t(locale, "browse")}<ArrowUpRight size={15} /></Link>}</div>
          </article>
        )) : (
          <div className="promo-placeholder">
            <p className="eyebrow">03 / STORE NOTE</p>
            <h2>{t(locale, "promotion")}</h2>
            <p>{t(locale, "emptyStoreBody")}</p>
            <Link className="text-link" href="/admin/login">{t(locale, "admin")}<ArrowUpRight size={15} /></Link>
          </div>
        )}
      </section>

      <section className="about-teaser section-block">
        <div className="about-number">04</div>
        <div className="about-teaser-copy">
          <p className="eyebrow">THE STORE / 7ANOOTY</p>
          <h2>{content.about_title || t(locale, "aboutTitle")}</h2>
          <p className="about-body">{content.about_body || t(locale, "aboutEmpty")}</p>
          <Link className="text-link" href="/about">{t(locale, "about")}<ArrowUpRight size={15} /></Link>
        </div>
        <div className="about-stamp" aria-hidden="true"><span>7</span><i></i><small>LOCAL<br />STORE</small></div>
      </section>

      <section className="newsletter-section">
        <div className="newsletter-intro">
          <p className="eyebrow">05 / KEEP IN TOUCH</p>
          <h2>{t(locale, "newsletter")}</h2>
          <p>{t(locale, "newsletterBody")}</p>
        </div>
        <NewsletterForm locale={locale} />
      </section>

      <section className="section-block testimonials-section">
        <div className="section-heading">
          <div><p className="eyebrow">06 / WORD OF MOUTH</p><h2>{t(locale, "testimonials")}</h2></div>
          <span className="testimonial-asterisk">✳</span>
        </div>
        {testimonials.length ? (
          <div className="testimonial-grid">
            {(testimonials as Array<{ id: string; quote: string; customer_name: string; attribution: string | null }>).map((item) => (
              <article className="testimonial-card" key={item.id}>
                <span className="quote-mark">“</span><blockquote>{item.quote}</blockquote>
                <div className="testimonial-author"><strong>{item.customer_name}</strong>{item.attribution && <span>{item.attribution}</span>}</div>
              </article>
            ))}
          </div>
        ) : <EmptyState title={t(locale, "testimonialsEmpty")} body={t(locale, "aboutEmpty")} />}
      </section>

      <section className="contact-section section-block" id="contact">
        <div className="contact-intro">
          <p className="eyebrow">07 / SAY HELLO</p>
          <h2>{t(locale, "contactTitle")}</h2>
          <p>{t(locale, "contactBody")}</p>
          <div className="contact-info-list">
            {settings.contact_email ? <a href={"mailto:" + settings.contact_email}>{settings.contact_email}<ArrowUpRight size={14} /></a> : <span>{t(locale, "addDetails")}</span>}
            {settings.contact_phone && <a href={"tel:" + settings.contact_phone}>{settings.contact_phone}<ArrowUpRight size={14} /></a>}
            {settings.whatsapp_number && <a href={"https://wa.me/" + settings.whatsapp_number.replace(/[^0-9]/g, "")} target="_blank" rel="noreferrer">WhatsApp<ArrowUpRight size={14} /></a>}
            {contactRows.map((row) => { const Icon = row.icon; return <span key={row.label}><Icon size={15} />{row.value}</span>; })}
          </div>
          <div className="map-placeholder"><MapPin size={18} /><span>Map location can be added in settings</span><span className="map-grid"></span></div>
        </div>
        <ContactForm locale={locale} />
      </section>
    </main>
  );
}
