"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { useCart, type CartItem } from "@/components/cart/CartProvider";
import type { Locale } from "@/lib/i18n";
import styles from "./AddToCart.module.css";

type Props = {
  product: Omit<CartItem, "qty" | "size">;
  sizes: string[];
  inStock: boolean;
  lang: Locale;
  labels: { size: string; add: string; added: string; soldOut: string; chooseSize: string; viewBag: string };
};

export function AddToCart({ product, sizes, inStock, lang, labels }: Props) {
  const { add } = useCart();
  const single = sizes.length === 1 ? sizes[0] : "";
  const [size, setSize] = useState(single);
  const [error, setError] = useState(false);
  const [added, setAdded] = useState(false);
  const errorId = useId();

  if (!inStock) {
    return (
      <button type="button" className="btn btn--block" disabled>
        {labels.soldOut}
      </button>
    );
  }

  function onAdd() {
    if (!size) {
      setError(true);
      return;
    }
    add({ ...product, size });
    setAdded(true);
  }

  return (
    <div className={styles.wrap}>
      {sizes.length > 1 && (
        <fieldset className={styles.sizes} aria-describedby={error ? errorId : undefined}>
          <legend className={styles.legend}>{labels.size}</legend>
          <div className={styles.options}>
            {sizes.map((s) => (
              <label key={s} className={styles.option}>
                <input
                  type="radio"
                  name="size"
                  value={s}
                  checked={size === s}
                  onChange={() => {
                    setSize(s);
                    setError(false);
                    setAdded(false);
                  }}
                />
                <span>{s}</span>
              </label>
            ))}
          </div>
          {error && (
            <p id={errorId} className="field-error" role="alert">
              {labels.chooseSize}
            </p>
          )}
        </fieldset>
      )}

      <button type="button" className="btn btn--block" onClick={onAdd}>
        {labels.add}
      </button>

      <p className={styles.status} aria-live="polite">
        {added && (
          <>
            {labels.added}.{" "}
            <Link href={`/${lang}/cart`} className="text-link">
              {labels.viewBag}
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
