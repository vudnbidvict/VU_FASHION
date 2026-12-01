import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { AppointmentForm } from "@/components/appointment/AppointmentForm";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";
import styles from "./appointment.module.css";

const IMAGE =
  "https://images.unsplash.com/photo-1772443324573-d3484e88666a?auto=format&fit=crop&w=1400&q=80";

export async function generateMetadata({ params }: PageProps<"/[lang]/appointment">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDictionary(lang).appointment.title } : {};
}

export default async function AppointmentPage({ params }: PageProps<"/[lang]/appointment">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDictionary(lang).appointment;

  return (
    <div className={`wrap ${styles.page}`}>
      <div className={styles.aside}>
        <div className={styles.media}>
          <Image src={IMAGE} alt="" fill priority sizes="(min-width: 900px) 38vw, 100vw" style={{ objectFit: "cover" }} />
        </div>
        <ul className={styles.houses}>
          {Object.values(t.boutiques).map((b) => (
            <li key={b}>{b}</li>
          ))}
          <li className={styles.hours}>{t.hours}</li>
        </ul>
      </div>
      <div className={styles.main}>
        <h1 className="display title-xl">{t.title}</h1>
        <p className="lead">{t.lead}</p>
        <AppointmentForm lang={lang} t={t} />
      </div>
    </div>
  );
}
