import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Image as ImageIcon } from "lucide-react";
import type { Locale, Product } from "@/lib/types";
import { formatMoney } from "@/lib/money";
import { t } from "@/lib/i18n";

export function ProductCard({ product, locale, currency }: { product: Product; locale: Locale; currency: string }) {
  const image = product.product_images?.slice().sort((a, b) => a.position - b.position)[0];
  return (
    <article className="product-card">
      <Link className="product-image" href={"/product/" + product.slug} aria-label={product.name}>
        {image?.image_url ? (
          <Image src={image.image_url} alt={image.alt_text || product.name} fill sizes="(max-width: 720px) 50vw, (max-width: 1100px) 33vw, 25vw" />
        ) : (
          <span className="image-placeholder"><ImageIcon size={24} strokeWidth={1.2} /><span>7anooty</span></span>
        )}
        {product.compare_at_price && product.compare_at_price > product.price && <span className="sale-tag">{t(locale, "sale")}</span>}
        <span className="card-arrow" aria-hidden="true"><ArrowUpRight size={17} /></span>
      </Link>
      <div className="product-card-info">
        <div>
          <p className="product-category">{product.category?.name || "7anooty"}</p>
          <h3><Link href={"/product/" + product.slug}>{product.name}</Link></h3>
        </div>
        <div className="price-stack">
          <strong>{formatMoney(product.price, currency, locale)}</strong>
          {product.compare_at_price && product.compare_at_price > product.price && <del>{formatMoney(product.compare_at_price, currency, locale)}</del>}
        </div>
      </div>
      <p className={"stock-note " + (product.stock_quantity > 0 && product.is_available ? "is-in-stock" : "")}>
        <span className="stock-dot"></span>{product.stock_quantity > 0 && product.is_available ? t(locale, "available") : t(locale, "unavailable")}
      </p>
    </article>
  );
}
