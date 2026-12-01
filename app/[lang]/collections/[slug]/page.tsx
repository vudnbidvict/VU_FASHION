import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { getDictionary } from "@/dictionaries";
import { getCollection } from "@/lib/data";
import { isLocale, pick } from "@/lib/i18n";
import styles from "../collections.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/collections/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const c = await getCollection(slug);
  return c ? { title: pick(c, "name", lang), description: pick(c, "desc", lang) } : {};
}

export default function LookbookPage({ params }: PageProps<"/[lang]/collections/[slug]">) {
  return (
    <Suspense fallback={<div style={{ minHeight: "86svh", background: "var(--celadon)" }} aria-busy="true" />}>
      <LookbookPageContent params={params} />
    </Suspense>
  );
}

async function LookbookPageContent({ params }: Pick<PageProps<"/[lang]/collections/[slug]">, "params">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const collection = await getCollection(slug);
  if (!collection) notFound();
  const dict = getDictionary(lang);

  return (
    <>
      <section className={styles.cover}>
        <Image src={collection.coverImage} alt="" fill priority sizes="100vw" style={{ objectFit: "cover" }} />
        <div className={styles.coverText}>
          <h1 className="display">{pick(collection, "name", lang)}</h1>
          <p>{pick(collection, "season", lang)}</p>
        </div>
      </section>

      <section className="wrap section">
        <p className={styles.intro}>{pick(collection, "desc", lang)}</p>
        <ol className={styles.looks}>
          {collection.products.map((p, i) => (
            <li key={p.id}>
              <ProductCard
                product={p}
                lang={lang}
                priority={i < 2}
                soldOutLabel={dict.shop.soldOut}
                eyebrow={`${dict.collections.look} ${String(p.lookNumber ?? i + 1).padStart(2, "0")}`}
                sizes="(min-width: 900px) 40vw, 50vw"
              />
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
