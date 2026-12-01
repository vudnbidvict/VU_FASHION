"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

export type CartItem = {
  productId: number;
  slug: string;
  nameVi: string;
  nameEn: string;
  price: number;
  image: string;
  size: string;
  qty: number;
};

type CartContextValue = {
  items: CartItem[];
  ready: boolean;
  count: number;
  subtotal: number;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (productId: number, size: string, qty: number) => void;
  remove: (productId: number, size: string) => void;
  clear: () => void;
};

const STORAGE_KEY = "vu-cart-v1";
const MAX_QTY = 5;
const CartContext = createContext<CartContextValue | null>(null);

function readStorage(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

function writeStorage(items: CartItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    /* private mode or storage blocked: cart lives in memory only */
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once on mount
    setItems(readStorage());
    setReady(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) setItems(readStorage());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const update = useCallback((fn: (prev: CartItem[]) => CartItem[]) => {
    setItems((prev) => {
      const next = fn(prev);
      writeStorage(next);
      return next;
    });
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      items,
      ready,
      count: items.reduce((n, i) => n + i.qty, 0),
      subtotal: items.reduce((n, i) => n + i.qty * i.price, 0),
      add: (item, qty = 1) =>
        update((prev) => {
          const found = prev.find((i) => i.productId === item.productId && i.size === item.size);
          if (found) {
            return prev.map((i) =>
              i === found ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i,
            );
          }
          return [...prev, { ...item, qty: Math.min(MAX_QTY, qty) }];
        }),
      setQty: (productId, size, qty) =>
        update((prev) =>
          prev
            .map((i) =>
              i.productId === productId && i.size === size
                ? { ...i, qty: Math.max(0, Math.min(MAX_QTY, qty)) }
                : i,
            )
            .filter((i) => i.qty > 0),
        ),
      remove: (productId, size) =>
        update((prev) => prev.filter((i) => !(i.productId === productId && i.size === size))),
      clear: () => update(() => []),
    }),
    [items, ready, update],
  );

  return <CartContext value={value}>{children}</CartContext>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
