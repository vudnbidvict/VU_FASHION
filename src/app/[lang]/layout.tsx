import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CartProvider } from "@/components/cart/CartProvider";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { getDictionary } from "@/dictionaries";
import { isLocale, locales } from "@/lib/i18n";
import { themeInitScript } from "@/lib/theme";
import "../fonts.css";
import "../globals.css";

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const dict = getDictionary(lang);
  const site = process.env.SITE_URL || "http://localhost:3000";
  return {
    metadataBase: new URL(site),
    title: { default: dict.meta.title, template: "%s — VU FASHION" },
    description: dict.meta.description,
    alternates: { languages: { vi: "/vi", en: "/en" } },
    openGraph: { siteName: "VU FASHION", locale: lang === "vi" ? "vi_VN" : "en_GB", type: "website" },
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eeeee8" },
    { media: "(prefers-color-scheme: dark)", color: "#121915" },
  ],
};

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <html suppressHydrationWarning lang={lang}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <a href="#main" className="skip-link">
          {dict.nav.skip}
        </a>
        <CartProvider>
          <SiteHeader lang={lang} nav={dict.nav} />
          <main id="main">
            <Suspense fallback={<div style={{ minHeight: "70vh" }} aria-busy="true" />}>
              {children}
            </Suspense>
          </main>
          <SiteFooter lang={lang} dict={dict} />
        </CartProvider>
      </body>
    </html>
  );
}
