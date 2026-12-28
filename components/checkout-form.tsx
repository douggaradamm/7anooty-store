"use client";

import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import { placeOrderAction, type ActionState } from "@/app/actions";
import { useCart } from "@/lib/cart-context";
import { formatMoney } from "@/lib/money";
import type { Locale } from "@/lib/types";
import { t } from "@/lib/i18n";

const initial: ActionState = {};

export function CheckoutForm({ locale, currency, deliveryFee }: { locale: Locale; currency: string; deliveryFee: number }) {
  const { items, subtotal } = useCart();
  const [state, action, pending] = useActionState(placeOrderAction, initial);
  const total = subtotal + deliveryFee;
  if (!items.length) {
    return <div className="checkout-empty"><CheckCircle2 size={23} /><p>{t(locale, "cartEmpty")}</p><Link className="text-link" href="/shop">{t(locale, "continueShopping")}<ArrowRight size={14} /></Link></div>;
  }
  return (
    <div className="checkout-layout">
      <form className="form-stack checkout-form" action={action}>
        <input type="hidden" name="cart_json" value={JSON.stringify(items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          variationId: item.variationId,
        })))} />
        <label className="field"><span>{t(locale, "name")}</span><input name="name" autoComplete="name" maxLength={160} required /></label>
        <div className="form-row">
          <label className="field"><span>{t(locale, "phone")}</span><input name="phone" type="tel" autoComplete="tel" minLength={6} maxLength={40} required /></label>
          <label className="field"><span>{t(locale, "email")}</span><input name="email" type="email" autoComplete="email" maxLength={254} /></label>
        </div>
        <label className="field"><span>{t(locale, "deliveryAddress")}</span><textarea name="address" rows={3} autoComplete="street-address" minLength={4} maxLength={500} required /></label>
        <label className="field"><span>{t(locale, "city")}</span><input name="city" autoComplete="address-level2" maxLength={120} required /></label>
        <label className="field"><span>Order note <small>(optional)</small></span><textarea name="note" rows={2} maxLength={1000} /></label>
        <p className="payment-note">{t(locale, "paymentNote")}</p>
        {state.error && <p className="form-error" role="alert">{state.error}</p>}
        <button className="button button-dark full-button" disabled={pending}>{pending ? t(locale, "placingOrder") : t(locale, "placeOrder")}<ArrowLeft size={15} /></button>
      </form>
      <aside className="order-summary checkout-summary">
        <p className="eyebrow">7ANOOTY / CHECKOUT</p>
        <h2>{t(locale, "orderSummary")}</h2>
        <div className="checkout-items">
          {items.map((item) => (
            <div className="checkout-item" key={item.id}>
              <span className="checkout-item-qty">{item.quantity}</span>
              <div><strong>{item.name}</strong>{item.variationName && <small>{item.variationName}</small>}</div>
              <span>{formatMoney(item.price * item.quantity, currency, locale)}</span>
            </div>
          ))}
        </div>
        <div className="summary-row"><span>{t(locale, "subtotal")}</span><strong>{formatMoney(subtotal, currency, locale)}</strong></div>
        <div className="summary-row"><span>{t(locale, "delivery")}</span><strong>{formatMoney(deliveryFee, currency, locale)}</strong></div>
        <div className="summary-total"><span>{t(locale, "total")}</span><strong>{formatMoney(total, currency, locale)}</strong></div>
      </aside>
    </div>
  );
}
