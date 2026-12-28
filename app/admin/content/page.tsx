import { AdminShell } from "@/components/admin-shell";
import { HomepageEditor } from "@/components/admin-forms";
import { requireAdmin } from "@/lib/auth";
import { getHomepageContent, getTestimonials } from "@/lib/data";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const [{ user }, locale, content, testimonials] = await Promise.all([requireAdmin(), getLocale(), getHomepageContent(), getTestimonials(false)]);
  return (
    <AdminShell locale={locale} active="content" title={t(locale, "content")} email={user.email || ""}>
      <div className="admin-page-heading"><div><p className="eyebrow">STOREFRONT / CONTENT</p><h1>{t(locale, "editHomepage")}</h1><p>Edit public copy and manage optional promotion and testimonial data.</p></div></div>
      <div className="admin-panel editor-panel content-editor-panel"><HomepageEditor content={content} testimonials={testimonials as Array<Record<string, unknown>>} locale={locale} /></div>
    </AdminShell>
  );
}
