import Image from "next/image";
import Link from "next/link";
import type { CatalogProduct } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { pick, type Locale } from "@/lib/i18n";
import styles from "./ProductCard.module.css";

type Props = {
  product: CatalogProduct;
  lang: Locale;
  sizes?: string;
  priority?: boolean;
  soldOutLabel: string;
  eyebrow?: string;
};

export function ProductCard({ product, lang, sizes, priority, soldOutLabel, eyebrow }: Props) {
  const [first, second] = product.images;
  const name = pick(product, "name", lang);
  return (
    <article className={styles.card}>
      <Link href={`/${lang}/product/${product.slug}`} className={styles.link}>
        <div className={styles.media}>
          {first && (
            <Image
              src={first}
              alt={name}
              fill
              sizes={sizes ?? "(min-width: 900px) 25vw, 50vw"}
              className={styles.img}
              priority={priority}
            />
          )}
          {second && (
            <Image
              src={second}
              alt=""
              fill
              sizes={sizes ?? "(min-width: 900px) 25vw, 50vw"}
              className={`${styles.img} ${styles.alt}`}
            />
          )}
        </div>
        <div className={styles.meta}>
          {eyebrow && <p className={styles.eyebrow}>{eyebrow}</p>}
          <h3 className={styles.name}>{name}</h3>
          <p className={styles.price}>
            {product.stock > 0 ? formatPrice(product.price) : soldOutLabel}
          </p>
        </div>
      </Link>
    </article>
  );
}
