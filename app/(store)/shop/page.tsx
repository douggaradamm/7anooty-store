import Link from "next/link";
import { ArrowLeft, ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import { getCategories, getProducts, getSettings } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/empty-state";

export const dynamic = "force-dynamic";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const read = (key: string) => typeof params[key] === "string" ? String(params[key]) : "";
  const page = Math.max(1, Number(read("page")) || 1);
  const min = read("min") ? Number(read("min")) : undefined;
  const max = read("max") ? Number(read("max")) : undefined;
  const [locale, settings, categories, result] = await Promise.all([
    getLocale(), getSettings(), getCategories(),
    getProducts({ search: read("q"), category: read("category"), min, max, sort: read("sort"), page, pageSize: 12 }),
  ]);
  const pages = Math.max(1, Math.ceil(result.count / 12));
  return (
    <main className="shop-page page-wrap">
      <div className="page-intro">
        <p className="eyebrow">7ANOOTY / CATALOG</p>
        <h1>{t(locale, "shopTitle")}</h1>
        <p>{t(locale, "emptyStoreBody")}</p>
      </div>
      <form className="shop-filters" method="get">
        <label className="search-control"><Search size={17} /><input name="q" type="search" defaultValue={read("q")} placeholder={t(locale, "search")} /></label>
        <label className="filter-control"><span>{t(locale, "category")}</span>
          <select name="category" defaultValue={read("category")}><option value="">{t(locale, "allCategories")}</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}</select>
        </label>
        <label className="filter-control"><span>{t(locale, "minPrice")}</span><input name="min" type="number" min="0" step="0.01" defaultValue={read("min")} /></label>
        <label className="filter-control"><span>{t(locale, "maxPrice")}</span><input name="max" type="number" min="0" step="0.01" defaultValue={read("max")} /></label>
        <label className="filter-control sort-control"><span>{t(locale, "sort")}</span>
          <select name="sort" defaultValue={read("sort")}><option value="">{t(locale, "sortNewest")}</option><option value="price-asc">{t(locale, "sortPriceLow")}</option><option value="price-desc">{t(locale, "sortPriceHigh")}</option></select>
        </label>
        <button className="filter-submit" type="submit"><SlidersHorizontal size={15} />{t(locale, "filter")}</button>
      </form>
      <div className="shop-result-line"><span>{result.count} {t(locale, "results")}</span><span>{t(locale, "page")} {page} {t(locale, "of")} {pages}</span></div>
      {result.products.length ? <div className="product-grid shop-grid">{result.products.map((product) => <ProductCard key={product.id} product={product} locale={locale} currency={settings.currency} />)}</div> :
        <EmptyState title={read("q") || read("category") || read("min") || read("max") ? t(locale, "noProducts") : t(locale, "emptyStoreTitle")} body={t(locale, "noProducts")} action={t(locale, "browse")} href="/shop" />}
      {pages > 1 && <nav className="pagination" aria-label="Pagination">
        {page > 1 && <Link href={"/shop?" + new URLSearchParams({ ...Object.fromEntries(Object.entries(params).filter(([, value]) => typeof value === "string").map(([key, value]) => [key, String(value)])), page: String(page - 1) })}><ArrowLeft size={14} />{t(locale, "previous")}</Link>}
        <span>{page} / {pages}</span>
        {page < pages && <Link href={"/shop?" + new URLSearchParams({ ...Object.fromEntries(Object.entries(params).filter(([, value]) => typeof value === "string").map(([key, value]) => [key, String(value)])), page: String(page + 1) })}>{t(locale, "next")}<ArrowRight size={14} /></Link>}
      </nav>}
    </main>
  );
}
