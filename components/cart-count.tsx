"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/lib/cart-context";

export function CartCount({ label }: { label: string }) {
  const { itemCount } = useCart();
  return (
    <Link className="icon-link cart-link" href="/cart" aria-label={label + " (" + itemCount + ")"}>
      <ShoppingBag size={19} strokeWidth={1.7} />
      <span className="cart-count">{itemCount}</span>
    </Link>
  );
}
