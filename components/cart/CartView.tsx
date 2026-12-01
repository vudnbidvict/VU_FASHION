"use client";

import Image from "next/image";
import Link from "next/link";
import type { Dictionary } from "@/dictionaries";
import { formatPrice, shippingFee } from "@/lib/format";
import type { Locale } from "@/lib/i18n";
import { useCart } from "./CartProvider";
import styles from "./cart.module.css";

type Props = { lang: Locale; t: Dictionary["cart"]; shopLabel: string };

export function CartView({ lang, t }: Props) {
  const { items, ready, subtotal, setQty, remove } = useCart();

  if (!ready) return <div className={styles.placeholder} aria-busy="true" />;

  if (items.length === 0) {
    return (
      <div className={styles.empty}>
        <p>{t.empty}</p>
        <Link href={`/${lang}/shop`} className="btn">
          {t.emptyCta}
        </Link>
      </div>
    );
  }

  const fee = shippingFee(subtotal);

  return (
    <div className={styles.layout}>
      <ul className={styles.items}>
        {items.map((item) => {
          const name = lang === "vi" ? item.nameVi : item.nameEn;
          return (
            <li key={`${item.productId}:${item.size}`} className={styles.item}>
              <Link href={`/${lang}/product/${item.slug}`} className={styles.thumb} tabIndex={-1} aria-hidden="true">
                {item.image && <Image src={item.image} alt="" fill sizes="120px" style={{ objectFit: "cover" }} />}
              </Link>
              <div className={styles.itemBody}>
                <Link href={`/${lang}/product/${item.slug}`} className={styles.itemName}>
                  {name}
                </Link>
                <p className={styles.muted}>
                  {t.size}: {item.size}
                </p>
                <div className={styles.qty} role="group" aria-label={`${t.qty}: ${name}`}>
                  <button
                    type="button"
                    onClick={() => setQty(item.productId, item.size, item.qty - 1)}
                    aria-label={t.decrease}
                  >
                    −
                  </button>
                  <output aria-live="polite">{item.qty}</output>
                  <button
                    type="button"
                    onClick={() => setQty(item.productId, item.size, item.qty + 1)}
                    aria-label={t.increase}
                    disabled={item.qty >= 5}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className={styles.itemEnd}>
                <p className={styles.price}>{formatPrice(item.price * item.qty)}</p>
                <button type="button" className={styles.remove} onClick={() => remove(item.productId, item.size)}>
                  {t.remove}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className={styles.summary} aria-label={t.total}>
        <dl>
          <div>
            <dt>{t.subtotal}</dt>
            <dd>{formatPrice(subtotal)}</dd>
          </div>
          <div>
            <dt>{t.shipping}</dt>
            <dd>{fee === 0 ? t.free : formatPrice(fee)}</dd>
          </div>
          <div className={styles.total}>
            <dt>{t.total}</dt>
            <dd>{formatPrice(subtotal + fee)}</dd>
          </div>
        </dl>
        <Link href={`/${lang}/checkout`} className="btn btn--block">
          {t.checkout}
        </Link>
      </aside>
    </div>
  );
}
