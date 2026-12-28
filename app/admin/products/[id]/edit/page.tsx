import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { ProductEditor } from "@/components/admin-forms";
import { requireAdmin } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import type { Product } from "@/lib/types";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ client, user }, locale, { id }] = await Promise.all([requireAdmin(), getLocale(), params]);
  const [{ data: product }, { data: categories }] = await Promise.all([
    client.from("products").select("*,product_images(id,image_url,alt_text,position),product_variations(id,name,sku,price_delta,stock_quantity,is_available)").eq("id", id).maybeSingle(),
    client.from("categories").select("id,name,slug,description,image_url,is_featured,is_visible").order("name"),
  ]);
  if (!product) notFound();
  return (
    <AdminShell locale={locale} active="products" title="Edit product" email={user.email || ""}>
      <div className="admin-page-heading"><div><Link className="back-link" href="/admin/products"><ArrowLeft size={14} />Products</Link><h1>Edit product</h1><p>{product.name}</p></div></div>
      <div className="admin-panel editor-panel"><ProductEditor product={product as Product} categories={categories || []} locale={locale} /></div>
    </AdminShell>
  );
}
