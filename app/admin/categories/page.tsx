import Link from "next/link";
import { ArrowUpRight, ChevronDown, Layers3, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { CategoryEditor } from "@/components/admin-forms";
import { deleteCategoryAction } from "@/app/actions";
import { requireAdmin } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const [{ client, user }, locale] = await Promise.all([requireAdmin(), getLocale()]);
  const { data } = await client.from("categories").select("id,name,slug,description,image_url,is_featured,is_visible").order("name");
  const categories = (data || []) as Category[];
  return (
    <AdminShell locale={locale} active="categories" title={t(locale, "categories")} email={user.email || ""}>
      <div className="admin-page-heading"><div><p className="eyebrow">CATALOG / CATEGORIES</p><h1>{t(locale, "manageCategories")}</h1><p>Categories update automatically across the storefront.</p></div></div>
      <div className="admin-content-grid">
        <section className="admin-panel editor-panel"><div className="admin-panel-head"><div><p className="eyebrow">NEW</p><h2>{t(locale, "addCategory")}</h2></div></div><CategoryEditor locale={locale} /></section>
        <section className="admin-panel category-list-panel">
          <div className="admin-panel-head"><div><p className="eyebrow">CATALOG</p><h2>{categories.length} {t(locale, "categories")}</h2></div></div>
          {categories.length ? <div className="category-admin-list">
            {categories.map((category) => (
              <details className="category-admin-item" key={category.id}>
                <summary>
                  <span className="category-admin-thumb">{category.image_url ? <img src={category.image_url} alt="" /> : <Layers3 size={16} />}</span>
                  <span className="category-admin-name"><strong>{category.name}</strong><small>/{category.slug}</small></span>
                  <span className={"status-pill " + (category.is_visible ? "status-published" : "status-draft")}>{category.is_visible ? t(locale, "published") : t(locale, "draft")}</span>
                  <ChevronDown size={16} />
                </summary>
                <div className="category-admin-edit"><CategoryEditor category={category} locale={locale} />
                  <form action={deleteCategoryAction}><input type="hidden" name="id" value={category.id} /><button className="button button-danger button-small" type="submit"><Trash2 size={14} />{t(locale, "deleteProduct")}</button></form>
                </div>
              </details>
            ))}
          </div> : <div className="admin-empty">{t(locale, "noCategories")}<Link href="/admin/content">{t(locale, "content")}<ArrowUpRight size={13} /></Link></div>}
        </section>
      </div>
    </AdminShell>
  );
}
