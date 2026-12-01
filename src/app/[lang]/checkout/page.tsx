import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CheckoutForm } from "@/components/cart/CheckoutForm";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/checkout">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDictionary(lang).checkout.title, robots: { index: false } } : {};
}

export default async function CheckoutPage({ params }: PageProps<"/[lang]/checkout">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <div className="wrap section">
      <h1 className="display title-xl" style={{ marginBottom: "clamp(32px, 5vw, 64px)" }}>
        {dict.checkout.title}
      </h1>
      <CheckoutForm lang={lang} t={dict.checkout} cartT={dict.cart} />
    </div>
  );
}
