export const BOUTIQUES = ["hanoi", "saigon"] as const;
export const PURPOSES = ["fitting", "bridal", "bespoke", "styling"] as const;
export const TIME_SLOTS = ["10:00", "11:30", "13:30", "15:00", "16:30", "18:00"] as const;

/** Today's date in Vietnam as YYYY-MM-DD. */
export function vnToday(now = new Date()): string {
  return new Date(now.getTime() + 7 * 3600 * 1000).toISOString().slice(0, 10);
}

/** Bookable: from tomorrow, up to 90 days ahead, closed on Mondays. */
export function isBookableDate(ymd: string, now = new Date()): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(ymd)) return false;
  const d = new Date(`${ymd}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return false;
  const today = new Date(`${vnToday(now)}T00:00:00Z`);
  const days = (d.getTime() - today.getTime()) / 86_400_000;
  return days >= 1 && days <= 90 && d.getUTCDay() !== 1;
}
