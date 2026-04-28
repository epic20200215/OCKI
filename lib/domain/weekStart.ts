import { toCalendarDay } from '@/lib/domain/calendar';

/** Local calendar Monday (YYYY-MM-DD) for the week containing `d`. */
export function mondayWeekStart(d: Date): string {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = x.getDay();
  const diff = day === 0 ? -6 : 1 - day;
  x.setDate(x.getDate() + diff);
  return toCalendarDay(x);
}
