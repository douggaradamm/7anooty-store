import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { ProductEditor } from "@/components/admin-forms";
import { requireAdmin } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";

export default async function NewProductPage() {
  const [{ client, user }, locale] = await Promise.all([requireAdmin(), getLocale()]);
  const { data: categories } = await client.from("categories").select("id,name,slug,description,image_url,is_featured,is_visible").order("name");
  return (
    <AdminShell locale={locale} active="addProduct" title="New product" email={user.email || ""}>
      <div className="admin-page-heading"><div><Link className="back-link" href="/admin/products"><ArrowLeft size={14} />Products</Link><h1>Add product</h1><p>Product details stay in draft until you publish them.</p></div></div>
      <div className="admin-panel editor-panel"><ProductEditor categories={categories || []} locale={locale} /></div>
    </AdminShell>
  );
}
