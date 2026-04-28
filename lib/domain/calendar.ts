/** Local calendar day string YYYY-MM-DD (device timezone). */
export function toCalendarDay(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Whole-day difference: calendarDayA - calendarDayB in days (A >= B). */
export function calendarDaysBetween(laterDay: string, earlierDay: string): number {
  const a = new Date(laterDay + 'T12:00:00');
  const b = new Date(earlierDay + 'T12:00:00');
  return Math.round((a.getTime() - b.getTime()) / 86400000);
}
