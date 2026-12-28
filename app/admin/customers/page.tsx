import { Users } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { formatMoney } from "@/lib/data";

export const dynamic = "force-dynamic";

type CustomerOrder = { id: string; order_number: string; total: number; currency: string; status: string; created_at: string };
type CustomerRecord = { id: string; name: string; email: string | null; phone: string; address: string | null; city: string | null; orders: CustomerOrder[] | null };

export default async function AdminCustomersPage() {
  const [{ client, user }, locale] = await Promise.all([requireAdmin(), getLocale()]);
  const { data, error } = await client.from("customers")
    .select("id,name,email,phone,address,city,created_at,orders(id,order_number,total,currency,status,created_at)")
    .order("created_at", { ascending: false });
  const customers = (data || []) as CustomerRecord[];
  return (
    <AdminShell locale={locale} active="customers" title={t(locale, "customers")} email={user.email || ""}>
      <div className="admin-page-heading"><div><p className="eyebrow">RELATIONSHIPS / CUSTOMERS</p><h1>{t(locale, "manageCustomers")}</h1><p>Customer details and order history from completed checkouts.</p></div></div>
      {error && <p className="form-error">Customer records could not be loaded. Check the database schema and permissions.</p>}
      {customers.length ? <div className="admin-panel table-panel"><div className="admin-table-wrap"><table className="admin-table customer-table">
        <thead><tr><th>{t(locale, "customer")}</th><th>{t(locale, "phone")}</th><th>{t(locale, "customerAddress")}</th><th>{t(locale, "orderHistory")}</th><th>Lifetime total</th></tr></thead>
        <tbody>{customers.map((customer) => {
          const customerOrders = customer.orders || [];
          const totals = customerOrders.reduce<Record<string, number>>((sum, order) => {
            sum[order.currency] = (sum[order.currency] || 0) + Number(order.total || 0);
            return sum;
          }, {});
          return <tr key={customer.id}>
            <td><strong>{customer.name}</strong><small>{customer.email || "—"}</small></td>
            <td>{customer.phone}</td>
            <td>{[customer.address, customer.city].filter(Boolean).join(", ") || "—"}</td>
            <td>{customerOrders.length}<div className="customer-order-list">{customerOrders.slice(0, 3).map((order) => <span key={order.id}>{order.order_number} · {t(locale, order.status as "pending" | "confirmed" | "processing" | "shipped" | "completed" | "cancelled")}</span>)}</div></td>
            <td>{Object.entries(totals).map(([currency, total]) => <span key={currency}>{formatMoney(total, currency, locale)} </span>)}</td>
          </tr>;
        })}</tbody>
      </table></div></div> : <div className="admin-panel admin-empty-state"><span className="admin-empty-icon"><Users size={20} /></span><h2>{t(locale, "noCustomers")}</h2><p>Customer profiles are created when an order is placed.</p></div>}
    </AdminShell>
  );
}
