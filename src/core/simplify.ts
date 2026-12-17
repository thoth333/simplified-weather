/**
 * Core logic: reduce "max / min" temperatures like a fraction.
 * The Kotlin widget must implement the same rules; shared cases live in
 * tests/cases/simplify-cases.json.
 */

/** Round half away from zero (四捨五入). Never returns -0. */
export function roundTemp(value: number): number {
  const r = Math.sign(value) * Math.round(Math.abs(value));
  return r === 0 ? 0 : r;
}

export function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x;
}

export interface Reduced {
  /** reduced numerator (max side), sign preserved */
  num: number;
  /** reduced denominator (min side), sign preserved */
  den: number;
  /** the number both sides were divided by (1 when nothing to reduce) */
  divisor: number;
  /** true when the pair could be reduced (divisor > 1) */
  reducible: boolean;
  /** the rounded inputs */
  max: number;
  min: number;
}

export function reduce(maxTemp: number, minTemp: number): Reduced {
  const max = roundTemp(maxTemp);
  const min = roundTemp(minTemp);
  const g = gcd(max, min); // gcd(0, 0) === 0
  const divisor = g === 0 ? 1 : g;
  const norm = (n: number) => {
    const v = n / divisor;
    return v === 0 ? 0 : v;
  };
  return {
    num: norm(max),
    den: norm(min),
    divisor,
    reducible: divisor > 1,
    max,
    min,
  };
}

export type Decimal =
  | { kind: 'number'; text: string }
  | { kind: 'infinity'; text: '∞' }
  | { kind: 'undefined'; text: '—' };

/** max / min as a decimal with one fractional digit. */
export function toDecimal(maxTemp: number, minTemp: number): Decimal {
  const max = roundTemp(maxTemp);
  const min = roundTemp(minTemp);
  if (min === 0) {
    // max >= min is expected, so max > 0 here; max === 0 is 0/0.
    return max === 0 ? { kind: 'undefined', text: '—' } : { kind: 'infinity', text: '∞' };
  }
  const q = Math.round(Math.abs(max / min) * 10) / 10; // half away from zero
  const negative = max / min < 0 && q !== 0;
  return { kind: 'number', text: `${negative ? '-' : ''}${q.toFixed(1)}` };
}

/** normal = the plain max / min without reducing */
export type Mode = 'fraction' | 'decimal' | 'normal';

/** Text such as "3 / 2" or "1.5". */
export function formatPair(maxTemp: number, minTemp: number, mode: Mode): string {
  if (mode === 'decimal') return toDecimal(maxTemp, minTemp).text;
  const r = reduce(maxTemp, minTemp);
  if (mode === 'normal') return `${r.max} / ${r.min}`;
  return `${r.num} / ${r.den}`;
}

/** Calculation steps such as "9 / 6 ÷ 3 = 3 / 2" (null when nothing was reduced). */
export function explain(maxTemp: number, minTemp: number): string | null {
  const r = reduce(maxTemp, minTemp);
  if (!r.reducible) return null;
  return `${r.max} / ${r.min} ÷ ${r.divisor} = ${r.num} / ${r.den}`;
}
