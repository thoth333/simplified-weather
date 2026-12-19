import { gcd, type Mode } from './simplify';

const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const;

/** "2026-12-17" -> { month: 12, day: 17, weekday: "木", weekdayIndex: 4 } (no timezone shift) */
export function parseDate(date: string) {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const weekdayIndex = new Date(y, m - 1, d).getDay();
  return { month: m, day: d, weekdayIndex, weekday: WEEKDAYS[weekdayIndex] as string };
}

/**
 * A date written like a temperature pair, following the same display mode:
 * normal "12/18", fraction "2/3" (reduced), decimal "0.67" (month ÷ day, two digits: one digit would make neighbors equal).
 */
export function formatMonthDay(date: string, mode: Mode = 'normal'): string {
  const { month, day } = parseDate(date);
  if (mode === 'decimal') return (month / day).toFixed(2);
  const g = mode === 'fraction' ? gcd(month, day) : 1;
  return `${month / g}/${day / g}`;
}

/** "12/17(木)" (the date part follows the mode) */
export function formatDay(date: string, mode: Mode = 'normal', weekday = true): string {
  return weekday ? `${formatMonthDay(date, mode)}(${parseDate(date).weekday})` : formatMonthDay(date, mode);
}

/** "2026-12-17T22:00" -> 22 */
export function hourOf(time: string): number {
  return Number(time.slice(11, 13));
}

/** "12月17日(木)"; in fraction / decimal mode the pair form, "3/17(木)" / "0.71(木)" */
export function formatLongDay(date: string, mode: Mode = 'normal', weekday = true): string {
  if (mode !== 'normal') return formatDay(date, mode, weekday);
  const p = parseDate(date);
  return `${p.month}月${p.day}日${weekday ? `(${p.weekday})` : ''}`;
}

export function formatPop(p: number | null): string {
  return p == null ? '--' : `${p}%`;
}
