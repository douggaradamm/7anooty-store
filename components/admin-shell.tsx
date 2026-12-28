import Link from "next/link";
import { LayoutDashboard, Package, PackagePlus, Layers3, ShoppingCart, Users, PanelsTopLeft, Settings2, LogOut, ArrowUpRight } from "lucide-react";
import { logoutAdminAction } from "@/app/actions";
import type { Locale } from "@/lib/types";
import { t } from "@/lib/i18n";

const navItems = [
  { href: "/admin/overview", key: "overview" as const, icon: LayoutDashboard },
  { href: "/admin/products", key: "products" as const, icon: Package },
  { href: "/admin/products/new", key: "addProduct" as const, icon: PackagePlus },
  { href: "/admin/categories", key: "categories" as const, icon: Layers3 },
  { href: "/admin/orders", key: "orders" as const, icon: ShoppingCart },
  { href: "/admin/customers", key: "customers" as const, icon: Users },
  { href: "/admin/content", key: "content" as const, icon: PanelsTopLeft },
  { href: "/admin/settings", key: "settings" as const, icon: Settings2 },
];

export function AdminShell({ children, locale, active, email, title }: {
  children: React.ReactNode;
  locale: Locale;
  active: string;
  email: string;
  title: string;
}) {
  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <Link href="/admin/overview" className="admin-brand"><span className="brand-logo admin-brand-mark"><img src="/brand-7-neon.png" alt="" /></span><span>7anooty</span><small>ADMIN</small></Link>
        <div className="admin-sidebar-label">Workspace</div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} className={active === item.key ? "active" : ""}><Icon size={17} strokeWidth={1.8} /><span>{t(locale, item.key)}</span>{active === item.key && <span className="nav-active-mark" />}</Link>;
          })}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link href="/" target="_blank"><ArrowUpRight size={15} />Open storefront</Link>
          <form action={logoutAdminAction}><button type="submit"><LogOut size={15} />{t(locale, "signOut")}</button></form>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-breadcrumb"><span>7anooty</span><i>/</i><strong>{title}</strong></div>
          <div className="admin-user"><span className="admin-user-avatar">{email.slice(0, 1).toUpperCase()}</span><span>{email}</span></div>
        </header>
        <main className="admin-content">{children}</main>
      </div>
      <details className="admin-mobile-menu">
        <summary><span className="brand-logo admin-brand-mark"><img src="/brand-7-neon.png" alt="" /></span><span>Admin menu</span></summary>
        <nav>
          {navItems.map((item) => {
            const Icon = item.icon;
            return <Link key={item.href} href={item.href} className={active === item.key ? "active" : ""}><Icon size={16} />{t(locale, item.key)}</Link>;
          })}
          <Link href="/"><ArrowUpRight size={15} />Open storefront</Link>
          <form action={logoutAdminAction}><button type="submit"><LogOut size={15} />{t(locale, "signOut")}</button></form>
        </nav>
      </details>
    </div>
  );
}
