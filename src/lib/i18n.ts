export const locales = ["vi", "en"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "vi";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Pick the Vietnamese or English field of a bilingual record. */
export function pick<T extends Record<string, unknown>, K extends string>(
  row: T,
  base: K,
  locale: Locale,
): string {
  const key = `${base}${locale === "vi" ? "Vi" : "En"}`;
  return String(row[key] ?? "");
}
