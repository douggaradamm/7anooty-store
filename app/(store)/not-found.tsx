import Link from "next/link";
import { getLocale } from "@/lib/i18n-server";
import { t } from "@/lib/i18n";
import { EmptyState } from "@/components/empty-state";

export default async function NotFound() {
  const locale = await getLocale();
  return <main className="not-found-page page-wrap"><EmptyState title={t(locale, "productNotFound")} body={t(locale, "noProducts")} action={t(locale, "continueShopping")} href="/shop" /><Link className="text-link" href="/">7anooty / Home</Link></main>;
}
