import Link from "next/link";
import type { Dictionary } from "@/dictionaries";
import type { Locale } from "@/lib/i18n";
import styles from "./SiteFooter.module.css";

type Props = { lang: Locale; dict: Dictionary };

export function SiteFooter({ lang, dict }: Props) {
  const f = dict.footer;
  return (
    <footer className={styles.footer}>
      <div className={`wrap ${styles.grid}`}>
        <div className={styles.brand}>
          <p className={styles.mark}>VU FASHION</p>
          <p className={styles.small}>{f.newsletterBody}</p>
          <Link href={`/${lang}/appointment`} className="btn btn--light">
            {dict.nav.appointment}
          </Link>
        </div>

        <div>
          <h2 className={styles.heading}>{f.boutiques}</h2>
          <ul className={styles.list}>
            {Object.values(dict.appointment.boutiques).map((b) => (
              <li key={b}>{b}</li>
            ))}
            <li className={styles.muted}>{dict.appointment.hours}</li>
          </ul>
        </div>

        <div>
          <h2 className={styles.heading}>{f.service}</h2>
          <ul className={styles.list}>
            {f.serviceItems.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>

        <nav aria-label="Footer">
          <h2 className={styles.heading}>VU</h2>
          <ul className={styles.list}>
            <li><Link href={`/${lang}/collections`}>{dict.nav.collections}</Link></li>
            <li><Link href={`/${lang}/shop`}>{dict.nav.shop}</Link></li>
            <li><Link href={`/${lang}/atelier`}>{dict.nav.atelier}</Link></li>
          </ul>
        </nav>
      </div>

      <div className={`wrap ${styles.base}`}>
        <p>© 2026 {f.rights}</p>
        <p>{f.photoCredit}</p>
      </div>
    </footer>
  );
}
