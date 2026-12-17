import { describe, expect, it } from 'vitest';
import cases from './cases/simplify-cases.json';
import { explain, formatPair, gcd, reduce, roundTemp, toDecimal } from '../src/core/simplify';

describe('roundTemp', () => {
  it('rounds half away from zero', () => {
    expect(roundTemp(2.5)).toBe(3);
    expect(roundTemp(-2.5)).toBe(-3);
    expect(roundTemp(2.4)).toBe(2);
    expect(roundTemp(-2.4)).toBe(-2);
  });
  it('never returns -0', () => {
    expect(Object.is(roundTemp(-0.4), 0)).toBe(true);
  });
});

describe('gcd', () => {
  it('handles zero and negatives', () => {
    expect(gcd(9, 6)).toBe(3);
    expect(gcd(0, 6)).toBe(6);
    expect(gcd(0, 0)).toBe(0);
    expect(gcd(-4, -6)).toBe(2);
  });
});

describe('shared cases', () => {
  for (const c of cases) {
    it(`${c.max} / ${c.min}`, () => {
      expect(formatPair(c.max, c.min, 'fraction')).toBe(c.fraction);
      expect(formatPair(c.max, c.min, 'decimal')).toBe(c.decimal);
      expect(formatPair(c.max, c.min, 'normal')).toBe(`${reduce(c.max, c.min).max} / ${reduce(c.max, c.min).min}`);
      expect(reduce(c.max, c.min).divisor).toBe(c.divisor);
    });
  }
});

describe('toDecimal', () => {
  it('uses infinity only for min = 0 with positive max', () => {
    expect(toDecimal(9, 0).kind).toBe('infinity');
    expect(toDecimal(0, 0).kind).toBe('undefined');
  });
});

describe('explain', () => {
  it('shows the steps when reducible', () => {
    expect(explain(9, 6)).toBe('9 / 6 ÷ 3 = 3 / 2');
  });
  it('returns null when already irreducible', () => {
    expect(explain(25, 12)).toBeNull();
  });
});
