"use client";

import { useState } from "react";
import { Check, ShoppingBag } from "lucide-react";
import type { Product, ProductVariation } from "@/lib/types";
import { useCart } from "@/lib/cart-context";

export function PurchasePanel({ product, currencyLabel, addLabel, availableLabel, unavailableLabel, chooseLabel }: {
  product: Product;
  currencyLabel: string;
  addLabel: string;
  availableLabel: string;
  unavailableLabel: string;
  chooseLabel: string;
}) {
  const { addItem } = useCart();
  const variations = product.product_variations?.filter((variation) => variation.is_available) || [];
  const [variationId, setVariationId] = useState(variations[0]?.id || "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const variation = variations.find((item) => item.id === variationId) as ProductVariation | undefined;
  const stock = variation ? variation.stock_quantity : product.stock_quantity;
  const available = product.is_available && stock > 0;

  function add() {
    if (!available || (variations.length > 0 && !variation)) return;
    addItem({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      price: Number(product.price) + Number(variation?.price_delta || 0),
      imageUrl: product.product_images?.[0]?.image_url || null,
      variationId: variation?.id || null,
      variationName: variation?.name || null,
    }, Math.min(quantity, stock));
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div className="purchase-panel">
      {variations.length > 0 && (
        <label className="field">
          <span>{chooseLabel}</span>
          <select value={variationId} onChange={(event) => setVariationId(event.target.value)}>
            <option value="">{chooseLabel}</option>
            {variations.map((item) => (
              <option key={item.id} value={item.id} disabled={item.stock_quantity < 1}>
                {item.name}{item.price_delta ? " · " + (item.price_delta > 0 ? "+" : "") + item.price_delta + " " + currencyLabel : ""}
              </option>
            ))}
          </select>
        </label>
      )}
      <div className="purchase-row">
        <label className="quantity-field">
          <span className="sr-only">Quantity</span>
          <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(Math.max(1, quantity - 1))}>−</button>
          <input type="number" min={1} max={Math.max(1, stock)} value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(Math.max(1, stock), Number(event.target.value) || 1)))} />
          <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(Math.min(Math.max(1, stock), quantity + 1))}>+</button>
        </label>
        <button className="button button-dark purchase-button" type="button" onClick={add} disabled={!available || (variations.length > 0 && !variation)}>
          {added ? <Check size={16} /> : <ShoppingBag size={16} />}
          {added ? "Added" : availableLabel && available ? addLabel : unavailableLabel}
        </button>
      </div>
      {!available && <p className="form-hint">{unavailableLabel}</p>}
    </div>
  );
}
