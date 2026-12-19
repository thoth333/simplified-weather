import type { Forecast } from '../data/openMeteo';

/** Temperature unit shown to the user. Data stays in ℃; convert only for display. */
export type Unit = 'C' | 'F';

/** Unlike the old ℃ label, ℉ is written "°F" (the single glyph ℉ is missing from many fonts). */
export function unitSymbol(unit: Unit): string {
  return unit === 'F' ? '°F' : '℃';
}

/** ℃ -> display unit, unrounded: rounding happens later, after conversion (32.0 °F, not 0 °C -> 0). */
export function toUnit(celsius: number, unit: Unit): number {
  return unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
}

/** Same forecast with every temperature converted (identity for ℃). */
export function convertForecast(f: Forecast, unit: Unit): Forecast {
  if (unit === 'C') return f;
  const t = (c: number) => toUnit(c, unit);
  return {
    ...f,
    current: { ...f.current, temperature: t(f.current.temperature) },
    hourly: f.hourly.map((h) => ({ ...h, temperature: t(h.temperature) })),
    daily: f.daily.map((d) => ({ ...d, max: t(d.max), min: t(d.min) })),
  };
}
