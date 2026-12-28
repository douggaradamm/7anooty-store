"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type CartLine = {
  id: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  imageUrl: string | null;
  quantity: number;
  variationId: string | null;
  variationName: string | null;
};

type CartContextValue = {
  items: CartLine[];
  itemCount: number;
  subtotal: number;
  addItem: (item: Omit<CartLine, "id" | "quantity">, quantity?: number) => void;
  setQuantity: (id: string, quantity: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "7anooty-cart-v1";

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartLine[];
        if (Array.isArray(parsed)) {
          setItems(parsed.filter((item) =>
            typeof item.productId === "string" &&
            typeof item.quantity === "number" &&
            item.quantity > 0 &&
            typeof item.price === "number"
          ));
        }
      }
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, ready]);

  const clearCart = useCallback(() => setItems([]), []);
  const value = useMemo<CartContextValue>(() => ({
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    addItem: (item, quantity = 1) => {
      const safeQuantity = Math.min(50, Math.max(1, Math.floor(quantity)));
      const id = item.productId + (item.variationId ? ":" + item.variationId : "");
      setItems((current) => {
        const existing = current.find((line) => line.id === id);
        if (existing) {
          return current.map((line) => line.id === id
            ? { ...line, quantity: Math.min(50, line.quantity + safeQuantity) }
            : line);
        }
        return [...current, { ...item, id, quantity: safeQuantity }];
      });
    },
    setQuantity: (id, quantity) => {
      const safeQuantity = Math.min(50, Math.max(1, Math.floor(quantity)));
      setItems((current) => current.map((item) => item.id === id ? { ...item, quantity: safeQuantity } : item));
    },
    removeItem: (id) => setItems((current) => current.filter((item) => item.id !== id)),
    clearCart,
  }), [items, clearCart]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
