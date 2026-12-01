import type { Locale } from "./i18n";

const vnd = new Intl.NumberFormat("vi-VN");

/** 24000000 -> "24.000.000 ₫" */
export function formatPrice(amount: number): string {
  return `${vnd.format(amount)} ₫`;
}

export function formatDate(date: Date | string, locale: Locale, withTime = false): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Ho_Chi_Minh",
  }).format(d);
}

export function parseImages(json: string): string[] {
  try {
    const value: unknown = JSON.parse(json);
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

export function parseSizes(csv: string): string[] {
  return csv
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Flat shipping inside Vietnam; free above 10 million VND. */
export function shippingFee(subtotal: number): number {
  return subtotal >= 10_000_000 ? 0 : 250_000;
}
