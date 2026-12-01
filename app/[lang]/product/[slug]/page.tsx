import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/product/AddToCart";
import { getDictionary } from "@/dictionaries";
import { getProduct } from "@/lib/data";
import { formatPrice } from "@/lib/format";
import { isLocale, pick } from "@/lib/i18n";
import styles from "./product.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/product/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const p = await getProduct(slug);
  if (!p) return {};
  return {
    title: pick(p, "name", lang),
    description: pick(p, "desc", lang),
    openGraph: { images: p.images[0] ? [{ url: p.images[0] }] : [] },
  };
}

export default function ProductPage({ params }: PageProps<"/[lang]/product/[slug]">) {
  return (
    <Suspense fallback={<div className="wrap" style={{ minHeight: "80vh" }} aria-busy="true" />}>
      <ProductPageContent params={params} />
    </Suspense>
  );
}

async function ProductPageContent({ params }: Pick<PageProps<"/[lang]/product/[slug]">, "params">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const product = await getProduct(slug);
  if (!product) notFound();
  const dict = getDictionary(lang);
  const t = dict.product;
  const name = pick(product, "name", lang);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name,
    image: product.images,
    description: pick(product, "desc", lang),
    brand: { "@type": "Brand", name: "VU FASHION" },
    offers: {
      "@type": "Offer",
      priceCurrency: "VND",
      price: product.price,
      availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    },
  };

  return (
    <div className={`wrap ${styles.page}`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <div className={styles.gallery}>
        {product.images.map((src, i) => (
          <div key={src} className={styles.shot}>
            <Image
              src={src}
              alt={i === 0 ? name : ""}
              fill
              priority={i === 0}
              sizes="(min-width: 900px) 55vw, 100vw"
              style={{ objectFit: "cover" }}
            />
          </div>
        ))}
      </div>

      <div className={styles.info}>
        <div className={styles.sticky}>
          <Link href={`/${lang}/shop`} className={styles.back}>
            {t.back}
          </Link>
          {product.collection && (
            <p className={styles.from}>
              {t.from}{" "}
              <Link href={`/${lang}/collections/${product.collection.slug}`}>
                {pick(product.collection, "name", lang)}
              </Link>
            </p>
          )}
          <h1 className={`display ${styles.name}`}>{name}</h1>
          <p className={styles.price}>{formatPrice(product.price)}</p>
          <p className={styles.desc}>{pick(product, "desc", lang)}</p>

          <AddToCart
            product={{
              productId: product.id,
              slug: product.slug,
              nameVi: product.nameVi,
              nameEn: product.nameEn,
              price: product.price,
              image: product.images[0] ?? "",
            }}
            sizes={product.sizes}
            inStock={product.stock > 0}
            labels={{
              size: t.size,
              add: t.add,
              added: t.added,
              soldOut: t.soldOut,
              chooseSize: t.chooseSize,
              viewBag: dict.cart.title,
            }}
            lang={lang}
          />
          <p className={styles.note}>{t.sizeGuide}</p>

          <dl className={styles.details}>
            <div>
              <dt>{t.material}</dt>
              <dd>{pick(product, "material", lang)}</dd>
            </div>
            <div>
              <dt>{lang === "vi" ? "Bảo quản" : "Care"}</dt>
              <dd>{t.care}</dd>
            </div>
            <div>
              <dt>{lang === "vi" ? "Giao hàng" : "Delivery"}</dt>
              <dd>{t.shipping}</dd>
            </div>
          </dl>
        </div>
      </div>
    </div>
  );
}
