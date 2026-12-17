const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'] as const;

/** "2026-12-17" -> { month: 12, day: 17, weekday: "木", weekdayIndex: 4 } (no timezone shift) */
export function parseDate(date: string) {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const weekdayIndex = new Date(y, m - 1, d).getDay();
  return { month: m, day: d, weekdayIndex, weekday: WEEKDAYS[weekdayIndex] as string };
}

/** "12/17(木)" */
export function formatDay(date: string): string {
  const p = parseDate(date);
  return `${p.month}/${p.day}(${p.weekday})`;
}

/** "2026-12-17T22:00" -> 22 */
export function hourOf(time: string): number {
  return Number(time.slice(11, 13));
}

/** "12月17日(木)" */
export function formatLongDay(date: string): string {
  const p = parseDate(date);
  return `${p.month}月${p.day}日(${p.weekday})`;
}

export function formatPop(p: number | null): string {
  return p == null ? '--' : `${p}%`;
}
