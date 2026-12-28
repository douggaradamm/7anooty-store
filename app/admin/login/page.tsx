import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { getAdminSession } from "@/lib/auth";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { AdminLoginForm } from "@/components/public-forms";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const [session, locale, params] = await Promise.all([getAdminSession(), getLocale(), searchParams]);
  if (params.error !== "config" && session?.role === "admin") redirect("/admin/overview");
  if (params.error !== "config" && session?.role === "killswitch") redirect("/admin/kill-switch");
  const initialError = params.error === "config" ? "Access codes or the Supabase server key are not configured yet." : params.error === "unauthorized" ? t(locale, "unauthorized") : undefined;
  return (
    <main className="login-page">
      <Link className="login-back" href="/"><ArrowLeft size={15} />7anooty storefront</Link>
      <div className="login-card">
        <div className="login-mark"><span className="brand-logo login-brand-mark"><img src="/brand-7-neon.png" alt="7anooty" /></span><ShieldCheck size={19} /></div>
        <p className="eyebrow">7ANOOTY / PRIVATE AREA</p>
        <h1>{t(locale, "adminLogin")}</h1>
        <p className="login-copy">Enter your access code to continue.</p>
        <AdminLoginForm locale={locale} initialError={initialError} />
      </div>
    </main>
  );
}

