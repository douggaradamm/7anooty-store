import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { deleteProductAction } from "@/app/actions";
import { AdminShell } from "@/components/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { getAllProductsForAdmin, formatMoney } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const [{ user }, locale, params] = await Promise.all([requireAdmin(), getLocale(), searchParams]);
  const query = params.q || "";
  const products = await getAllProductsForAdmin(query);
  return (
    <AdminShell locale={locale} active="products" title={t(locale, "products")} email={user.email || ""}>
      <div className="admin-page-heading"><div><p className="eyebrow">CATALOG / PRODUCTS</p><h1>{t(locale, "manageProducts")}</h1><p>Keep product details, availability, stock, and images in one place.</p></div><Link className="button button-dark" href="/admin/products/new">{t(locale, "addProduct")}<ArrowUpRight size={15} /></Link></div>
      <div className="admin-toolbar">
        <form className="admin-search" method="get"><Search size={16} /><input type="search" name="q" defaultValue={query} placeholder={t(locale, "search")} /><button type="submit">Search</button></form>
        <span className="toolbar-count">{products.length} items</span>
      </div>
      {products.length ? (
        <div className="admin-panel table-panel"><div className="admin-table-wrap"><table className="admin-table products-table"><thead><tr><th>{t(locale, "products")}</th><th>{t(locale, "category")}</th><th>{t(locale, "price")}</th><th>{t(locale, "stock")}</th><th>Status</th><th></th></tr></thead><tbody>
          {products.map((product) => <tr key={product.id}>
            <td><div className="table-product">{product.product_images?.[0]?.image_url ? <img src={product.product_images[0].image_url} alt="" /> : <span className="table-product-placeholder">7</span>}<div><strong>{product.name}</strong><small>/{product.slug}</small></div></div></td>
            <td>{product.category?.name || "—"}</td>
            <td>{formatMoney(product.price, "MAD", locale)}{product.compare_at_price && <small><del>{formatMoney(product.compare_at_price, "MAD", locale)}</del></small>}</td>
            <td>{product.stock_quantity}</td>
            <td><span className={"status-pill status-" + product.status}>{t(locale, product.status)}</span></td>
            <td><div className="table-actions"><Link className="icon-button" href={"/admin/products/" + product.id + "/edit"} aria-label={t(locale, "editProduct")}><ArrowUpRight size={16} /></Link><form action={deleteProductAction}><input type="hidden" name="id" value={product.id} /><button className="icon-button" aria-label={t(locale, "deleteProduct")}>×</button></form></div></td>
          </tr>)}
        </tbody></table></div></div>
      ) : <div className="admin-panel admin-empty-state"><span className="admin-empty-icon">✳</span><h2>{t(locale, "noProducts")}</h2><p>{t(locale, "emptyStoreBody")}</p><Link className="button button-dark" href="/admin/products/new">{t(locale, "addProduct")}<ArrowUpRight size={15} /></Link></div>}
    </AdminShell>
  );
}
