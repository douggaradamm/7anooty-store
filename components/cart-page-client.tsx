"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, Minus, Plus, Trash2 } from "lucide-react";
import type { Locale } from "@/lib/types";
import { formatMoney } from "@/lib/money";
import { t } from "@/lib/i18n";
import { useCart } from "@/lib/cart-context";
import { EmptyState } from "@/components/empty-state";

export function CartPageClient({ locale, currency }: { locale: Locale; currency: string }) {
  const { items, subtotal, setQuantity, removeItem } = useCart();
  if (!items.length) {
    return <EmptyState title={t(locale, "cartEmpty")} body={t(locale, "emptyStoreBody")} action={t(locale, "continueShopping")} href="/shop" />;
  }
  return (
    <div className="cart-layout">
      <div className="cart-lines">
        {items.map((item) => (
          <article className="cart-line" key={item.id}>
            <Link href={"/product/" + item.slug} className="cart-line-image">
              {item.imageUrl ? <Image src={item.imageUrl} alt={item.name} fill sizes="120px" /> : <span>7anooty</span>}
            </Link>
            <div className="cart-line-copy">
              <Link className="cart-line-name" href={"/product/" + item.slug}>{item.name}</Link>
              {item.variationName && <span className="cart-variation">{item.variationName}</span>}
              <strong>{formatMoney(item.price, currency, locale)}</strong>
              <div className="cart-line-controls">
                <div className="quantity-field compact">
                  <button type="button" aria-label="Decrease quantity" onClick={() => item.quantity === 1 ? removeItem(item.id) : setQuantity(item.id, item.quantity - 1)}><Minus size={13} /></button>
                  <input type="number" min={1} max={50} value={item.quantity} onChange={(event) => setQuantity(item.id, Number(event.target.value) || 1)} aria-label={t(locale, "quantity")} />
                  <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(item.id, item.quantity + 1)}><Plus size={13} /></button>
                </div>
                <button className="remove-button" type="button" onClick={() => removeItem(item.id)}><Trash2 size={14} />{t(locale, "remove")}</button>
              </div>
            </div>
            <strong className="cart-line-total">{formatMoney(item.price * item.quantity, currency, locale)}</strong>
          </article>
        ))}
        <Link className="text-link cart-back" href="/shop"><ArrowLeft size={15} />{t(locale, "continueShopping")}</Link>
      </div>
      <aside className="order-summary">
        <p className="eyebrow">7ANOOTY / CART</p>
        <h2>{t(locale, "orderSummary")}</h2>
        <div className="summary-row"><span>{t(locale, "subtotal")}</span><strong>{formatMoney(subtotal, currency, locale)}</strong></div>
        <div className="summary-row"><span>{t(locale, "delivery")}</span><span>Calculated at checkout</span></div>
        <div className="summary-total"><span>{t(locale, "total")}</span><strong>{formatMoney(subtotal, currency, locale)}</strong></div>
        <Link href="/checkout" className="button button-dark full-button">{t(locale, "checkout")}<ArrowLeft size={15} /></Link>
        <p className="secure-note">No payment is collected online.</p>
      </aside>
    </div>
  );
}
