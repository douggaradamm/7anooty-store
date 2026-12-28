import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { AdminLoginForm } from "@/components/public-forms";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const [session, locale, params] = await Promise.all([getAdminSession(), getLocale(), searchParams]);
  if (session) redirect(params.next || "/admin/overview");
  const initialError = params.error === "config" ? t(locale, "configMissing") : params.error === "unauthorized" ? t(locale, "unauthorized") : undefined;
  return (
    <main className="login-page">
      <Link className="login-back" href="/"><ArrowLeft size={15} />7anooty storefront</Link>
      <div className="login-card">
        <div className="login-mark"><span className="brand-logo login-brand-mark"><img src="/brand-7-neon.png" alt="7anooty" /></span><ShieldCheck size={19} /></div>
        <p className="eyebrow">7ANOOTY / PRIVATE AREA</p>
        <h1>{t(locale, "adminLogin")}</h1>
        <p className="login-copy">Sign in with the administrator account created in Supabase.</p>
        <AdminLoginForm nextPath={params.next || "/admin/overview"} locale={locale} initialError={initialError} />
      </div>
    </main>
  );
}
