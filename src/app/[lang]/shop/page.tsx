import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { getDictionary, type Dictionary } from "@/dictionaries";
import { CATEGORIES, getProducts } from "@/lib/data";
import { isLocale, type Locale } from "@/lib/i18n";
import styles from "./shop.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/shop">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDictionary(lang).shop.title } : {};
}

export default async function ShopPage({ params, searchParams }: PageProps<"/[lang]/shop">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <div className="wrap section">
      <header className={styles.head}>
        <h1 className="display title-xl">{dict.shop.title}</h1>
      </header>
      <Suspense fallback={<div className={styles.placeholder} aria-busy="true" />}>
        <Results lang={lang} dict={dict} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Results({
  lang,
  dict,
  searchParams,
}: {
  lang: Locale;
  dict: Dictionary;
  searchParams: PageProps<"/[lang]/shop">["searchParams"];
}) {
  const raw = (await searchParams).c;
  const active = typeof raw === "string" && (CATEGORIES as readonly string[]).includes(raw) ? raw : undefined;
  const products = await getProducts(active);

  const tabs = [{ key: undefined, label: dict.shop.all }, ...CATEGORIES.map((c) => ({ key: c, label: dict.shop.categories[c] }))];

  return (
    <>
      <nav aria-label={dict.shop.title} className={styles.filters}>
        <ul>
          {tabs.map((t) => (
            <li key={t.key ?? "all"}>
              <Link
                href={t.key ? `/${lang}/shop?c=${t.key}` : `/${lang}/shop`}
                aria-current={active === t.key ? "page" : undefined}
                scroll={false}
              >
                {t.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {products.length === 0 ? (
        <p className={styles.empty}>{dict.shop.empty}</p>
      ) : (
        <div className={styles.grid}>
          {products.map((p, i) => (
            <ProductCard key={p.id} product={p} lang={lang} priority={i < 4} soldOutLabel={dict.shop.soldOut} />
          ))}
        </div>
      )}
    </>
  );
}
