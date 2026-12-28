import Link from "next/link";
import { Check, ArrowUpRight } from "lucide-react";
import { ClearCartAfterOrder } from "@/components/confirmation-clear";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";

export default async function OrderConfirmationPage({ searchParams }: { searchParams: Promise<{ number?: string }> }) {
  const [locale, params] = await Promise.all([getLocale(), searchParams]);
  return (
    <main className="confirmation-page page-wrap">
      <ClearCartAfterOrder />
      <div className="confirmation-mark"><Check size={25} /></div>
      <p className="eyebrow">7ANOOTY / ORDER</p>
      <h1>{t(locale, "orderReceived")}</h1>
      <p>{t(locale, "orderReceivedBody")}</p>
      {params.number && <div className="confirmation-number"><span>Order reference</span><strong>{params.number}</strong></div>}
      <Link className="button button-dark" href="/shop">{t(locale, "continueShopping")}<ArrowUpRight size={15} /></Link>
    </main>
  );
}
