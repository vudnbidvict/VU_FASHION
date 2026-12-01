import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { getCollections } from "@/lib/data";
import { isLocale, pick } from "@/lib/i18n";
import styles from "./collections.module.css";

export async function generateMetadata({ params }: PageProps<"/[lang]/collections">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDictionary(lang).collections.title } : {};
}

export default async function CollectionsPage({ params }: PageProps<"/[lang]/collections">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const collections = await getCollections();

  return (
    <div className="wrap section">
      <header className={styles.head}>
        <h1 className="display title-xl">{dict.collections.title}</h1>
        <p className="lead">{dict.collections.lead}</p>
      </header>

      <div className={styles.list}>
        {collections.map((c, i) => (
          <article key={c.id} className={styles.row} data-flip={i % 2 === 1}>
            <Link href={`/${lang}/collections/${c.slug}`} className={styles.media} tabIndex={-1} aria-hidden="true">
              <Image src={c.coverImage} alt="" fill sizes="(min-width: 900px) 55vw, 100vw" className={styles.img} priority={i === 0} />
            </Link>
            <div className={styles.text}>
              <p className={styles.season}>{pick(c, "season", lang)}</p>
              <h2 className={`display ${styles.name}`}>{pick(c, "name", lang)}</h2>
              <p className="prose">{pick(c, "desc", lang)}</p>
              <Link href={`/${lang}/collections/${c.slug}`} className="btn btn--ghost">
                {dict.collections.view}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
