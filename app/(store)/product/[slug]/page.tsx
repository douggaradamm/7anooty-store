import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ChevronRight } from "lucide-react";
import { getFeaturedRelatedProducts, getProductBySlug, getSettings } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { formatMoney } from "@/lib/data";
import { PurchasePanel } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";

export const dynamic = "force-dynamic";

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [locale, settings, product] = await Promise.all([getLocale(), getSettings(), getProductBySlug(slug)]);
  if (!product) notFound();
  const related = await getFeaturedRelatedProducts(product.category_id, product.id);
  const images = (product.product_images || []).slice().sort((a, b) => a.position - b.position);
  return (
    <main className="product-page page-wrap">
      <nav className="breadcrumbs"><Link href="/shop">{t(locale, "shop")}</Link><ChevronRight size={13} /><span>{product.name}</span></nav>
      <div className="product-detail">
        <div className="product-gallery">
          {images.length ? images.map((image, index) => (
            <div className="detail-image" key={image.id || image.image_url}>
              <Image src={image.image_url} alt={image.alt_text || product.name} fill priority={index === 0} sizes="(max-width: 700px) 100vw, 55vw" />
            </div>
          )) : <div className="detail-image product-image-placeholder"><span>7anooty</span></div>}
        </div>
        <div className="product-detail-copy">
          <p className="eyebrow">{product.category?.name || t(locale, "shop")}</p>
          <h1>{product.name}</h1>
          <div className="detail-price">
            <strong>{formatMoney(product.price, settings.currency, locale)}</strong>
            {product.compare_at_price && product.compare_at_price > product.price && <del>{formatMoney(product.compare_at_price, settings.currency, locale)}</del>}
          </div>
          <p className={"stock-note " + (product.stock_quantity > 0 && product.is_available ? "is-in-stock" : "")}><span className="stock-dot"></span>{product.stock_quantity > 0 && product.is_available ? t(locale, "available") : t(locale, "unavailable")}</p>
          {product.description && <div className="product-description"><h2>{t(locale, "description")}</h2><p>{product.description}</p></div>}
          <PurchasePanel product={product} currencyLabel={settings.currency} addLabel={t(locale, "addToCart")} availableLabel={t(locale, "available")} unavailableLabel={t(locale, "unavailable")} chooseLabel={t(locale, "chooseVariation")} />
          <div className="product-meta-block"><span>7ANOOTY / {product.slug.toUpperCase()}</span><span>{settings.currency}</span></div>
        </div>
      </div>
      {related.length > 0 && <section className="related-section"><div className="section-heading"><div><p className="eyebrow">MORE TO EXPLORE</p><h2>{t(locale, "related")}</h2></div><Link className="text-link" href="/shop"><ArrowLeft size={15} />{t(locale, "shop")}</Link></div><div className="product-grid">{related.map((item) => <ProductCard key={item.id} product={item} locale={locale} currency={settings.currency} />)}</div></section>}
    </main>
  );
}
