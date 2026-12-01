"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCart } from "@/components/cart/CartProvider";
import type { Dictionary } from "@/dictionaries";
import type { Locale } from "@/lib/i18n";
import styles from "./SiteHeader.module.css";
import { ThemeToggle } from "./ThemeToggle";

type Props = { lang: Locale; nav: Dictionary["nav"] };
type NavLink = { href: string; label: string };

// The header is part of every page's static shell. Anything that reads the
// URL (usePathname) lives in small components behind <Suspense>, with a
// URL-independent fallback, so dynamic routes can still prerender.

export function SiteHeader({ lang, nav }: Props) {
  const { count, ready } = useCart();
  const [open, setOpen] = useState(false);
  const otherLang: Locale = lang === "vi" ? "en" : "vi";

  const links: NavLink[] = [
    { href: `/${lang}/collections`, label: nav.collections },
    { href: `/${lang}/shop`, label: nav.shop },
    { href: `/${lang}/atelier`, label: nav.atelier },
    { href: `/${lang}/appointment`, label: nav.appointment },
  ];

  const langLinkProps = {
    hrefLang: otherLang,
    lang: otherLang,
    className: styles.lang,
    "aria-label": nav.switchLabel,
    children: otherLang.toUpperCase(),
  };

  return (
    <header className={styles.header}>
      <Suspense fallback={null}>
        <CloseOnNavigate onNavigate={() => setOpen(false)} />
      </Suspense>
      <div className={styles.inner}>
        <button
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls="site-nav"
          onClick={() => setOpen((v) => !v)}
        >
          <span className={styles.menuIcon} data-open={open} aria-hidden="true" />
          <span className="visually-hidden">{open ? nav.close : nav.menu}</span>
        </button>

        <nav id="site-nav" className={styles.nav} data-open={open} aria-label="Main">
          <Suspense fallback={<NavList links={links} current={null} />}>
            <ActiveNavList links={links} />
          </Suspense>
        </nav>

        <Link href={`/${lang}`} className={styles.logo} aria-label="VU FASHION">
          VU
        </Link>

        <div className={styles.actions}>
          <ThemeToggle className={styles.theme} labels={{ toDark: nav.themeDark, toLight: nav.themeLight }} />
          <Suspense fallback={<Link href={`/${otherLang}`} {...langLinkProps} />}>
            <LangSwitch lang={lang} otherLang={otherLang} linkProps={langLinkProps} />
          </Suspense>
          <Link href={`/${lang}/cart`} className={styles.bag}>
            {nav.cart}
            <span className={styles.count} aria-live="polite">
              {ready && count > 0 ? ` (${count})` : ""}
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function NavList({ links, current }: { links: NavLink[]; current: string | null }) {
  return (
    <ul>
      {links.map((l) => (
        <li key={l.href}>
          <Link href={l.href} aria-current={current?.startsWith(l.href) ? "page" : undefined}>
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function ActiveNavList({ links }: { links: NavLink[] }) {
  return <NavList links={links} current={usePathname()} />;
}

function LangSwitch({
  lang,
  otherLang,
  linkProps,
}: {
  lang: Locale;
  otherLang: Locale;
  linkProps: Omit<React.ComponentProps<typeof Link>, "href">;
}) {
  const pathname = usePathname() ?? `/${lang}`;
  const href = pathname.replace(/^\/(vi|en)(?=\/|$)/, `/${otherLang}`);
  return <Link href={href} {...linkProps} />;
}

/** Closes the mobile menu after each navigation. */
function CloseOnNavigate({ onNavigate }: { onNavigate: () => void }) {
  const pathname = usePathname();
  useEffect(() => {
    onNavigate();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run only when the path changes
  }, [pathname]);
  return null;
}
