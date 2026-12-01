import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";
import styles from "./atelier.module.css";

// Placeholder photos (Unsplash licence), self-hosted in public/images.
const u = (id: string) => `/images/${id}.jpg`;
const IMAGES = [
  u("1619043518800-7f14be467dca"), // silk folds
  u("1772443324964-074a1bc4db99"), // celadon silk, close
  u("1787505136296-1e8f0750e5ff"), // draping on a form
];

export async function generateMetadata({ params }: PageProps<"/[lang]/atelier">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDictionary(lang).atelier.title } : {};
}

export default async function AtelierPage({ params }: PageProps<"/[lang]/atelier">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const a = getDictionary(lang).atelier;

  return (
    <div className="wrap section">
      <header className={styles.head}>
        <h1 className="display title-xl">{a.title}</h1>
        <p className={styles.lead}>{a.lead}</p>
      </header>

      <div className={styles.chapters}>
        {a.sections.map((s, i) => (
          <section key={s.title} className={styles.chapter} aria-labelledby={`ch-${i}`}>
            <div className={styles.media}>
              <Image src={IMAGES[i]} alt="" fill sizes="(min-width: 900px) 45vw, 100vw" style={{ objectFit: "cover" }} />
            </div>
            <div className={styles.text}>
              <h2 id={`ch-${i}`} className="display title-lg">
                {s.title}
              </h2>
              <p className="prose">{s.body}</p>
            </div>
          </section>
        ))}
      </div>

      <div className={styles.cta}>
        <Link href={`/${lang}/appointment`} className="btn">
          {a.cta}
        </Link>
      </div>
    </div>
  );
}
