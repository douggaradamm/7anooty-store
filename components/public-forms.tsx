"use client";

import { useActionState } from "react";
import { contactMessageAction, newsletterAction, loginAdminAction, type ActionState } from "@/app/actions";
import type { Locale } from "@/lib/types";
import { t } from "@/lib/i18n";

const initial: ActionState = {};

export function NewsletterForm({ locale }: { locale: Locale }) {
  const [state, action, pending] = useActionState(newsletterAction, initial);
  return (
    <form className="newsletter-form" action={action}>
      <label className="sr-only" htmlFor="newsletter-email">{t(locale, "email")}</label>
      <input id="newsletter-email" name="email" type="email" placeholder={t(locale, "email")} autoComplete="email" required />
      <button className="button button-dark" disabled={pending}>{pending ? t(locale, "loading") : t(locale, "subscribe")}</button>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {state.success && <p className="form-success" role="status">{state.success}</p>}
    </form>
  );
}

export function ContactForm({ locale }: { locale: Locale }) {
  const [state, action, pending] = useActionState(contactMessageAction, initial);
  return (
    <form className="form-stack contact-form" action={action}>
      <div className="form-row">
        <label className="field"><span>{t(locale, "name")}</span><input name="name" autoComplete="name" maxLength={160} required /></label>
        <label className="field"><span>{t(locale, "email")}</span><input name="email" type="email" autoComplete="email" maxLength={254} required /></label>
      </div>
      <label className="field"><span>{t(locale, "phone")}</span><input name="phone" type="tel" autoComplete="tel" maxLength={40} /></label>
      <label className="field"><span>{t(locale, "message")}</span><textarea name="message" rows={5} minLength={10} maxLength={5000} required /></label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      {state.success && <p className="form-success" role="status">{state.success}</p>}
      <button className="button button-dark" disabled={pending}>{pending ? t(locale, "loading") : t(locale, "sendMessage")}</button>
    </form>
  );
}

export function AdminLoginForm({ nextPath, locale, initialError }: { nextPath: string; locale: Locale; initialError?: string }) {
  const [state, action, pending] = useActionState(loginAdminAction, initialError ? { error: initialError } : initial);
  return (
    <form className="form-stack login-form" action={action}>
      <input type="hidden" name="next" value={nextPath} />
      <label className="field"><span>{t(locale, "email")}</span><input name="email" type="email" autoComplete="username" required maxLength={254} /></label>
      <label className="field"><span>Password</span><input name="password" type="password" autoComplete="current-password" required minLength={8} maxLength={200} /></label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="button button-dark" disabled={pending}>{pending ? t(locale, "loading") : t(locale, "signIn")}</button>
      <p className="form-hint">Administrator accounts are created in Supabase. Public registration is disabled.</p>
    </form>
  );
}
