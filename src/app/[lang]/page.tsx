import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product/ProductCard";
import { getDictionary } from "@/dictionaries";
import { getCollections, getFeaturedProducts } from "@/lib/data";
import { isLocale, pick } from "@/lib/i18n";
import styles from "./home.module.css";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1772443325326-37a7286c807c?auto=format&fit=crop&w=1800&q=80";
const SILK_IMAGE =
  "https://images.unsplash.com/photo-1619043518800-7f14be467dca?auto=format&fit=crop&w=1400&q=80";
const PEARL_IMAGE =
  "https://images.unsplash.com/photo-1772443325918-40e31193ef8f?auto=format&fit=crop&w=1400&q=80";

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const h = dict.home;
  const [featured, collections] = await Promise.all([getFeaturedProducts(), getCollections()]);

  return (
    <>
      {/* Hero: the one loud moment on the page */}
      <section className={styles.hero} aria-labelledby="hero-title">
        <div className={styles.heroMedia}>
          <Image
            src={HERO_IMAGE}
            alt={lang === "vi" ? "Người mẫu mặc áo dài lụa men ngọc giữa rèm tơ" : "Model in a celadon silk áo dài between silk curtains"}
            fill
            priority
            sizes="(min-width: 900px) 48vw, 100vw"
            className={styles.heroImg}
          />
        </div>
        <p className={styles.wordmark} aria-hidden="true">
          VU
        </p>
        <div className={styles.heroText}>
          <p className={styles.kicker}>{h.heroKicker}</p>
          <h1 id="hero-title" className={`display ${styles.heroTitle}`}>
            {h.heroTitle}
          </h1>
          <p className={styles.heroLead}>{h.heroLead}</p>
          <div className={styles.heroCtas}>
            <Link href={`/${lang}/collections/lua-ngoc`} className="btn">
              {h.heroCta}
            </Link>
            <Link href={`/${lang}/appointment`} className="text-link">
              {h.heroCta2}
            </Link>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className={`section wrap ${styles.featured}`} aria-labelledby="featured-title">
        <div className={styles.rowHead}>
          <h2 id="featured-title" className="display title-lg">
            {h.featuredTitle}
          </h2>
          <Link href={`/${lang}/shop`} className="text-link">
            {h.featuredLink}
          </Link>
        </div>
        <div className={styles.featuredGrid}>
          {featured.slice(0, 5).map((p, i) => (
            <div key={p.id} className={styles[`f${i}`]}>
              <ProductCard
                product={p}
                lang={lang}
                soldOutLabel={dict.shop.soldOut}
                sizes={i === 0 ? "(min-width: 900px) 40vw, 100vw" : "(min-width: 900px) 20vw, 50vw"}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Collections */}
      <section className={styles.collections} aria-labelledby="collections-title">
        <div className="wrap">
          <h2 id="collections-title" className={`display title-lg ${styles.collectionsTitle}`}>
            {h.collectionsTitle}
          </h2>
          <ol className={styles.collectionList}>
            {collections.map((c) => (
              <li key={c.id} className={styles.collectionItem}>
                <Link href={`/${lang}/collections/${c.slug}`} className={styles.collectionLink}>
                  <div className={styles.collectionMedia}>
                    <Image
                      src={c.coverImage}
                      alt=""
                      fill
                      sizes="(min-width: 900px) 33vw, 100vw"
                      className={styles.cover}
                    />
                  </div>
                  <p className={styles.season}>{pick(c, "season", lang)}</p>
                  <h3 className={`display ${styles.collectionName}`}>{pick(c, "name", lang)}</h3>
                  <p className={styles.collectionDesc}>{pick(c, "desc", lang)}</p>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Atelier */}
      <section className={styles.atelier} aria-labelledby="atelier-title">
        <div className={`wrap ${styles.atelierGrid}`}>
          <div className={styles.atelierMedia}>
            <Image src={SILK_IMAGE} alt="" fill sizes="(min-width: 900px) 40vw, 100vw" className={styles.cover} />
          </div>
          <div className={styles.atelierText}>
            <h2 id="atelier-title" className="display title-lg">
              {h.atelierTitle}
            </h2>
            <p className="prose">{h.atelierBody}</p>
            <dl className={styles.facts}>
              {h.stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.value}</dt>
                  <dd>{s.label}</dd>
                </div>
              ))}
            </dl>
            <Link href={`/${lang}/atelier`} className="text-link">
              {h.atelierLink}
            </Link>
          </div>
        </div>
      </section>

      {/* Appointment */}
      <section className={styles.appointment} aria-labelledby="appt-title">
        <div className={`wrap ${styles.appointmentGrid}`}>
          <div>
            <h2 id="appt-title" className="display title-xl">
              {h.appointmentTitle}
            </h2>
          </div>
          <div className={styles.appointmentText}>
            <p>{h.appointmentBody}</p>
            <Link href={`/${lang}/appointment`} className="btn btn--light">
              {h.appointmentCta}
            </Link>
          </div>
          <div className={styles.appointmentMedia}>
            <Image src={PEARL_IMAGE} alt="" fill sizes="(min-width: 900px) 25vw, 60vw" className={styles.cover} />
          </div>
        </div>
      </section>
    </>
  );
}
