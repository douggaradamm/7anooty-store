import Link from "next/link";
import { ArrowUpRight, Box, Layers3, ShoppingCart, Users } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { formatMoney } from "@/lib/data";
import type { StoreOrder } from "@/lib/types";

export const dynamic = "force-dynamic";

type RecentProduct = { id: string; name: string; status: string; stock_quantity: number; price: number };

export default async function AdminOverviewPage() {
  const [{ client, user }, locale] = await Promise.all([requireAdmin(), getLocale()]);
  const [products, categories, orders, customers, recent, recentProducts] = await Promise.all([
    client.from("products").select("id", { count: "exact", head: true }),
    client.from("categories").select("id", { count: "exact", head: true }),
    client.from("orders").select("id", { count: "exact", head: true }),
    client.from("customers").select("id", { count: "exact", head: true }),
    client.from("orders").select("id,order_number,status,total,currency,customer_name,created_at").order("created_at", { ascending: false }).limit(5),
    client.from("products").select("id,name,status,stock_quantity,price,updated_at").order("updated_at", { ascending: false }).limit(5),
  ]);
  const cards = [
    { label: t(locale, "totalProducts"), count: products.count || 0, icon: Box, href: "/admin/products" },
    { label: t(locale, "totalCategories"), count: categories.count || 0, icon: Layers3, href: "/admin/categories" },
    { label: t(locale, "totalOrders"), count: orders.count || 0, icon: ShoppingCart, href: "/admin/orders" },
    { label: t(locale, "totalCustomers"), count: customers.count || 0, icon: Users, href: "/admin/customers" },
  ];
  return (
    <AdminShell locale={locale} active="overview" title={t(locale, "overview")} email={user.email || ""}>
      <div className="admin-page-heading"><div><p className="eyebrow">STORE / OVERVIEW</p><h1>{t(locale, "dashboard")}</h1><p>Current activity for 7anooty.</p></div><Link className="button button-dark" href="/admin/products/new">{t(locale, "addProduct")}<ArrowUpRight size={15} /></Link></div>
      <div className="admin-stat-grid">
        {cards.map((card) => { const Icon = card.icon; return <Link className="admin-stat-card" href={card.href} key={card.label}><span className="admin-stat-icon"><Icon size={18} /></span><span className="admin-stat-label">{card.label}</span><strong>{card.count}</strong><ArrowUpRight className="admin-stat-arrow" size={16} /></Link>; })}
      </div>
      <div className="admin-overview-grid">
        <section className="admin-panel">
          <div className="admin-panel-head"><div><p className="eyebrow">LATEST</p><h2>{t(locale, "recentOrders")}</h2></div><Link href="/admin/orders" className="text-link">{t(locale, "viewAll")}<ArrowUpRight size={14} /></Link></div>
          {recent.data?.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>{t(locale, "order")}</th><th>{t(locale, "customer")}</th><th>{t(locale, "status")}</th><th>{t(locale, "total")}</th></tr></thead><tbody>{(recent.data as StoreOrder[]).map((order) => <tr key={order.id}><td><strong>{order.order_number}</strong><small>{new Date(order.created_at).toLocaleDateString()}</small></td><td>{order.customer_name}</td><td><span className={"status-pill status-" + order.status}>{t(locale, order.status)}</span></td><td>{formatMoney(order.total, order.currency, locale)}</td></tr>)}</tbody></table></div> : <div className="admin-empty">{t(locale, "noOrders")}</div>}
        </section>
        <section className="admin-panel">
          <div className="admin-panel-head"><div><p className="eyebrow">CATALOG</p><h2>{t(locale, "recentActivity")}</h2></div><Link href="/admin/products" className="text-link">{t(locale, "products")}<ArrowUpRight size={14} /></Link></div>
          {recentProducts.data?.length ? <div className="activity-list">{(recentProducts.data as RecentProduct[]).map((product) => <div className="activity-item" key={product.id}><span className="activity-dot"></span><div><strong>{product.name}</strong><span>{product.status} · {product.stock_quantity} stock</span></div><span>{formatMoney(product.price, "MAD", locale)}</span></div>)}</div> : <div className="admin-empty">{t(locale, "emptyAdmin")}<Link href="/admin/products/new">{t(locale, "addProduct")}<ArrowUpRight size={13} /></Link></div>}
        </section>
      </div>
    </AdminShell>
  );
}
