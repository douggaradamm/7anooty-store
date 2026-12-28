"use client";

import { startTransition, useState, useActionState, type FormEvent } from "react";
import { Plus, Trash2, UploadCloud, X } from "lucide-react";
import { saveProductAction, saveCategoryAction, saveHomepageAction, saveSettingsAction, type ActionState } from "@/app/actions";
import { AssetField } from "@/components/asset-field";
import { createBrowserSupabaseClient } from "@/lib/supabase/browser";
import type { Category, HomepageContent, Product, SiteSettings } from "@/lib/types";
import type { Locale } from "@/lib/types";
import { t } from "@/lib/i18n";

const emptyState: ActionState = {};

type VariationDraft = { name: string; sku: string; price_delta: string; stock_quantity: string; is_available: boolean };

export function ProductEditor({ product, categories, locale }: { product?: Product; categories: Category[]; locale: Locale }) {
  const [state, action, pending] = useActionState(saveProductAction, emptyState);
  const [images, setImages] = useState((product?.product_images || []).slice().sort((a, b) => a.position - b.position));
  const [files, setFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [variationRows, setVariationRows] = useState<VariationDraft[]>(
    (product?.product_variations || []).map((item) => ({
      name: item.name,
      sku: item.sku || "",
      price_delta: String(item.price_delta || 0),
      stock_quantity: String(item.stock_quantity || 0),
      is_available: item.is_available,
    }))
  );
  function setVariation(index: number, field: keyof VariationDraft, value: string | boolean) {
    setVariationRows((current) => current.map((row, rowIndex) => rowIndex === index ? { ...row, [field]: value } : row));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setUploadError("");
    setUploading(true);
    try {
      const uploaded = [];
      if (files.length) {
        const supabase = createBrowserSupabaseClient();
        for (const file of files) {
          if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) throw new Error("Each image must be an image file up to 5 MB.");
          const safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-");
          const path = "products/" + crypto.randomUUID() + "-" + safeName;
          const { error } = await supabase.storage.from("store-assets").upload(path, file, { cacheControl: "3600", contentType: file.type });
          if (error) throw error;
          const { data } = supabase.storage.from("store-assets").getPublicUrl(path);
          uploaded.push({ image_url: data.publicUrl, alt_text: file.name, position: images.length + uploaded.length });
        }
      }
      const formData = new FormData(form);
      formData.set("images_json", JSON.stringify([...images, ...uploaded].map((item, index) => ({ image_url: item.image_url, alt_text: item.alt_text || "", position: index }))));
      formData.set("variations_json", JSON.stringify(variationRows.map((row) => ({
        ...row,
        price_delta: Number(row.price_delta) || 0,
        stock_quantity: Number(row.stock_quantity) || 0,
      }))));
      startTransition(() => action(formData));
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form className="form-stack admin-form" onSubmit={handleSubmit}>
      <input type="hidden" name="id" value={product?.id || ""} />
      <div className="form-row">
        <label className="field"><span>{t(locale, "productName")}</span><input name="name" defaultValue={product?.name || ""} maxLength={180} required /></label>
        <label className="field"><span>{t(locale, "slug")}</span><input name="slug" defaultValue={product?.slug || ""} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required /></label>
      </div>
      <label className="field"><span>{t(locale, "productDescription")}</span><textarea name="description" rows={5} maxLength={10000} defaultValue={product?.description || ""} /></label>
      <div className="form-row three-cols">
        <label className="field"><span>{t(locale, "price")}</span><input name="price" type="number" min="0" step="0.01" defaultValue={product?.price ?? ""} required /></label>
        <label className="field"><span>{t(locale, "comparePrice")}</span><input name="compare_at_price" type="number" min="0" step="0.01" defaultValue={product?.compare_at_price ?? ""} /></label>
        <label className="field"><span>{t(locale, "stock")}</span><input name="stock_quantity" type="number" min="0" step="1" defaultValue={product?.stock_quantity ?? 0} required /></label>
      </div>
      <label className="field"><span>{t(locale, "category")}</span>
        <select name="category_id" defaultValue={product?.category_id || ""}>
          <option value="">—</option>
          {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
        </select>
      </label>
      <div className="field">
        <span>{t(locale, "productImages")}</span>
        <div className="image-upload-box">
          {images.map((image, index) => (
            <div className="upload-thumb" key={image.id || image.image_url}>
              <img src={image.image_url} alt={image.alt_text || product?.name || "Product image"} />
              <button type="button" aria-label="Remove image" onClick={() => setImages((current) => current.filter((_, i) => i !== index))}><X size={14} /></button>
            </div>
          ))}
          <label className="upload-add">
            <UploadCloud size={20} />
            <span>{files.length ? files.length + " selected" : t(locale, "uploadImages")}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={(event) => setFiles(Array.from(event.target.files || []))} />
          </label>
        </div>
        <small className="form-hint">Images upload to the store-assets bucket. Maximum 5 MB each.</small>
      </div>
      <div className="admin-form-section">
        <div className="section-title-row"><div><h3>Variations</h3><p>Optional sizes, colors, or other choices.</p></div>
          <button className="button button-light button-small" type="button" onClick={() => setVariationRows((rows) => [...rows, { name: "", sku: "", price_delta: "0", stock_quantity: "0", is_available: true }])}><Plus size={15} />Add variation</button>
        </div>
        {variationRows.length === 0 && <p className="empty-inline">No variations added.</p>}
        <div className="variation-list">
          {variationRows.map((row, index) => (
            <div className="variation-row" key={index}>
              <input aria-label="Variation name" placeholder="Option name" value={row.name} onChange={(event) => setVariation(index, "name", event.target.value)} required />
              <input aria-label="SKU" placeholder="SKU" value={row.sku} onChange={(event) => setVariation(index, "sku", event.target.value)} />
              <input aria-label="Price adjustment" placeholder="Price adjustment" type="number" step="0.01" value={row.price_delta} onChange={(event) => setVariation(index, "price_delta", event.target.value)} />
              <input aria-label="Variation stock" placeholder="Stock" type="number" min="0" value={row.stock_quantity} onChange={(event) => setVariation(index, "stock_quantity", event.target.value)} />
              <button type="button" className="icon-button danger-icon" aria-label="Remove variation" onClick={() => setVariationRows((rows) => rows.filter((_, i) => i !== index))}><Trash2 size={16} /></button>
            </div>
          ))}
        </div>
      </div>
      <div className="check-row">
        <label><input name="is_available" type="checkbox" defaultChecked={product?.is_available ?? true} />Available for sale</label>
        <label><input name="is_featured" type="checkbox" defaultChecked={product?.is_featured ?? false} />{t(locale, "featured")}</label>
        <label className="field status-select"><span>Status</span><select name="status" defaultValue={product?.status || "draft"}><option value="draft">{t(locale, "draft")}</option><option value="published">{t(locale, "published")}</option></select></label>
      </div>
      {(state.error || uploadError) && <p className="form-error" role="alert">{state.error || uploadError}</p>}
      <div className="form-actions">
        <a className="button button-light" href="/admin/products">{t(locale, "cancel")}</a>
        <button className="button button-dark" type="submit" disabled={pending || uploading}>{pending || uploading ? t(locale, "loading") : t(locale, "saveProduct")}</button>
      </div>
    </form>
  );
}

export function CategoryEditor({ category, locale }: { category?: Category; locale: Locale }) {
  const [state, action, pending] = useActionState(saveCategoryAction, emptyState);
  return (
    <form className="form-stack category-editor" action={action}>
      <input type="hidden" name="id" value={category?.id || ""} />
      <div className="form-row">
        <label className="field"><span>{t(locale, "categoryName")}</span><input name="name" defaultValue={category?.name || ""} required maxLength={120} /></label>
        <label className="field"><span>{t(locale, "slug")}</span><input name="slug" defaultValue={category?.slug || ""} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" required /></label>
      </div>
      <label className="field"><span>{t(locale, "categoryDescription")}</span><textarea name="description" rows={3} defaultValue={category?.description || ""} maxLength={5000} /></label>
      <AssetField name="image_url" label={t(locale, "categoryImage")} prefix="categories" initialUrl={category?.image_url || ""} />
      <div className="check-row">
        <label><input name="is_featured" type="checkbox" defaultChecked={category?.is_featured || false} />{t(locale, "featureCategory")}</label>
        <label><input name="is_visible" type="checkbox" defaultChecked={category?.is_visible ?? true} />Visible in shop</label>
      </div>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="button button-dark" disabled={pending}>{pending ? t(locale, "loading") : category ? t(locale, "save") : t(locale, "addCategory")}</button>
    </form>
  );
}

export function HomepageEditor({ content, testimonials, locale }: { content: HomepageContent; testimonials: Array<Record<string, unknown>>; locale: Locale }) {
  const [state, action, pending] = useActionState(saveHomepageAction, emptyState);
  return (
    <form className="form-stack admin-form" action={action}>
      <section className="admin-form-section">
        <div className="section-title-row"><div><h3>Hero</h3><p>Homepage introduction and primary action.</p></div></div>
        <label className="field"><span>{t(locale, "heroTitle")}</span><input name="hero_title" defaultValue={content.hero_title} maxLength={180} required /></label>
        <label className="field"><span>{t(locale, "heroSubtitle")}</span><textarea name="hero_subtitle" rows={3} defaultValue={content.hero_subtitle} maxLength={2000} /></label>
        <AssetField name="hero_image_url" label={t(locale, "heroImage")} prefix="homepage" initialUrl={content.hero_image_url || ""} />
        <label className="field"><span>{t(locale, "heroButton")}</span><input name="hero_cta_label" defaultValue={content.hero_cta_label} maxLength={80} required /></label>
      </section>
      <section className="admin-form-section">
        <div className="section-title-row"><div><h3>{t(locale, "aboutContent")}</h3><p>Leave the body empty to show an admin-only setup prompt.</p></div></div>
        <label className="field"><span>About heading</span><input name="about_title" defaultValue={content.about_title} maxLength={180} required /></label>
        <label className="field"><span>About text</span><textarea name="about_body" rows={5} defaultValue={content.about_body} maxLength={5000} /></label>
        <label className="field"><span>Footer note</span><textarea name="footer_content" rows={2} defaultValue={content.footer_content} maxLength={2000} /></label>
      </section>
      <section className="admin-form-section">
        <div className="section-title-row"><div><h3>Promotional banners</h3><p>Enter a JSON array. The default is empty.</p></div></div>
        <label className="field"><span>{t(locale, "bannersJson")}</span><textarea name="banners" rows={6} defaultValue={JSON.stringify(content.banners || [], null, 2)} /></label>
      </section>
      <section className="admin-form-section">
        <div className="section-title-row"><div><h3>{t(locale, "testimonialsAdmin")}</h3><p>Existing entries are shown below as editable JSON.</p></div></div>
        <label className="field"><span>{t(locale, "testimonialsAdmin")}</span><textarea name="testimonials" rows={8} defaultValue={JSON.stringify(testimonials.map((item) => ({
          customer_name: item.customer_name,
          quote: item.quote,
          attribution: item.attribution || "",
          is_published: item.is_published,
          position: item.position || 0,
        })), null, 2)} /></label>
      </section>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {state.success && <p className="form-success" role="status">{state.success}</p>}
      <button className="button button-dark admin-save" disabled={pending}>{pending ? t(locale, "loading") : t(locale, "saveContent")}</button>
    </form>
  );
}

export function SettingsEditor({ settings, locale }: { settings: SiteSettings; locale: Locale }) {
  const [state, action, pending] = useActionState(saveSettingsAction, emptyState);
  return (
    <form className="form-stack admin-form" action={action}>
      <section className="admin-form-section">
        <div className="section-title-row"><div><h3>Identity</h3><p>Store name, logo, currency, and default language.</p></div></div>
        <div className="form-row">
          <label className="field"><span>{t(locale, "storeName")}</span><input name="store_name" defaultValue={settings.store_name} required maxLength={120} /></label>
          <label className="field"><span>{t(locale, "currency")}</span><input name="currency" defaultValue={settings.currency || "MAD"} pattern="[A-Za-z]{3}" maxLength={3} required /></label>
        </div>
        <label className="field"><span>{t(locale, "defaultLanguage")}</span>
          <select name="default_locale" defaultValue={settings.default_locale}>
            <option value="en">English</option><option value="fr">Français</option><option value="ar">العربية</option>
          </select>
        </label>
        <AssetField name="logo_url" label={t(locale, "logo")} prefix="brand" initialUrl={settings.logo_url || ""} />
      </section>
      <section className="admin-form-section">
        <div className="section-title-row"><div><h3>{t(locale, "contactInfo")}</h3><p>Leave a field blank until the store has confirmed details.</p></div></div>
        <div className="form-row">
          <label className="field"><span>{t(locale, "email")}</span><input name="contact_email" type="email" defaultValue={settings.contact_email || ""} /></label>
          <label className="field"><span>{t(locale, "phone")}</span><input name="contact_phone" type="tel" defaultValue={settings.contact_phone || ""} /></label>
        </div>
        <div className="form-row">
          <label className="field"><span>{t(locale, "whatsapp")}</span><input name="whatsapp_number" type="tel" defaultValue={settings.whatsapp_number || ""} /></label>
          <label className="field"><span>{t(locale, "city")}</span><input name="city" defaultValue={settings.city || ""} /></label>
        </div>
        <label className="field"><span>{t(locale, "address")}</span><textarea name="address" rows={2} defaultValue={settings.address || ""} /></label>
      </section>
      <section className="admin-form-section">
        <div className="section-title-row"><div><h3>Store operations</h3><p>Enter valid JSON objects. Delivery fee is used in checkout.</p></div></div>
        <label className="field"><span>{t(locale, "socialLinks")}</span><textarea name="social_links" rows={4} defaultValue={JSON.stringify(settings.social_links || {}, null, 2)} /></label>
        <label className="field"><span>{t(locale, "deliverySettings")}</span><textarea name="delivery_settings" rows={4} defaultValue={JSON.stringify(settings.delivery_settings || {}, null, 2)} /></label>
        <label className="field"><span>{t(locale, "openingHours")}</span><textarea name="opening_hours" rows={5} defaultValue={JSON.stringify(settings.opening_hours || {}, null, 2)} /></label>
      </section>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {state.success && <p className="form-success" role="status">{state.success}</p>}
      <button className="button button-dark admin-save" disabled={pending}>{pending ? t(locale, "loading") : t(locale, "saveSettings")}</button>
    </form>
  );
}
