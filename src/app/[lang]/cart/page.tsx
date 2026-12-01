import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CartView } from "@/components/cart/CartView";
import { getDictionary } from "@/dictionaries";
import { isLocale } from "@/lib/i18n";

export async function generateMetadata({ params }: PageProps<"/[lang]/cart">): Promise<Metadata> {
  const { lang } = await params;
  return isLocale(lang) ? { title: getDictionary(lang).cart.title, robots: { index: false } } : {};
}

export default async function CartPage({ params }: PageProps<"/[lang]/cart">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  return (
    <div className="wrap section">
      <h1 className="display title-xl" style={{ marginBottom: "clamp(32px, 5vw, 64px)" }}>
        {dict.cart.title}
      </h1>
      <CartView lang={lang} t={dict.cart} shopLabel={dict.nav.shop} />
    </div>
  );
}
