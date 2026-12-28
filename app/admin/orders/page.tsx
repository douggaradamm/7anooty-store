import { AdminShell } from "@/components/admin-shell";
import { updateOrderStatusAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { formatMoney } from "@/lib/data";
import type { OrderStatus, StoreOrder } from "@/lib/types";

export const dynamic = "force-dynamic";
const statuses: OrderStatus[] = ["pending", "confirmed", "processing", "shipped", "completed", "cancelled"];

export default async function AdminOrdersPage() {
  const [{ client, user }, locale] = await Promise.all([requireAdmin(), getLocale()]);
  const { data, error } = await client.from("orders")
    .select("*, order_items(id,product_name,variation_name,quantity,unit_price)")
    .order("created_at", { ascending: false });
  const orders = (data || []) as StoreOrder[];
  return (
    <AdminShell locale={locale} active="orders" title={t(locale, "orders")} email={user.email || ""}>
      <div className="admin-page-heading"><div><p className="eyebrow">SALES / ORDERS</p><h1>{t(locale, "manageOrders")}</h1><p>Review customer details, line items, totals, and fulfillment status.</p></div></div>
      {error && <p className="form-error">Orders could not be loaded. Check the database schema and permissions.</p>}
      {orders.length ? <div className="admin-panel table-panel"><div className="admin-table-wrap"><table className="admin-table orders-table">
        <thead><tr><th>{t(locale, "order")}</th><th>{t(locale, "customer")}</th><th>{t(locale, "total")}</th><th>{t(locale, "status")}</th><th>Fulfillment</th><th>Items</th></tr></thead>
        <tbody>{orders.map((order) => <tr key={order.id}>
          <td><strong>{order.order_number}</strong><small>{new Date(order.created_at).toLocaleString()}</small></td>
          <td><strong>{order.customer_name}</strong><small>{order.customer_phone}{order.customer_email ? " · " + order.customer_email : ""}</small><small>{order.delivery_address}, {order.city}</small></td>
          <td>{formatMoney(Number(order.total), order.currency, locale)}</td>
          <td><span className={"status-pill status-" + order.status}>{t(locale, order.status)}</span></td>
          <td><form className="status-form" action={updateOrderStatusAction}><input type="hidden" name="id" value={order.id} /><select name="status" defaultValue={order.status} aria-label={t(locale, "status")}>{statuses.map((status) => <option value={status} key={status}>{t(locale, status)}</option>)}</select><button type="submit">{t(locale, "updateStatus")}</button></form></td>
          <td><details className="order-items-details"><summary>{order.order_items?.length || 0} items</summary><ul>{(order.order_items || []).map((item) => <li key={item.id}><span>{item.quantity} × {item.product_name}{item.variation_name ? " / " + item.variation_name : ""}</span><strong>{formatMoney(Number(item.unit_price) * item.quantity, order.currency, locale)}</strong></li>)}</ul><p>Subtotal {formatMoney(Number(order.subtotal), order.currency, locale)}<br />Delivery {formatMoney(Number(order.delivery_fee), order.currency, locale)}</p></details></td>
        </tr>)}</tbody>
      </table></div></div> : <div className="admin-panel admin-empty-state"><span className="admin-empty-icon">◌</span><h2>{t(locale, "noOrders")}</h2><p>Orders placed from the checkout will be listed here.</p></div>}
    </AdminShell>
  );
}
