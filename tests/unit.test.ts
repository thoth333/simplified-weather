import { describe, expect, it } from 'vitest';
import { formatPair } from '../src/core/simplify';
import { convertForecast, toUnit, unitSymbol } from '../src/core/unit';
import type { Forecast } from '../src/data/openMeteo';

describe('toUnit', () => {
  it('converts ℃ to ℉ without rounding', () => {
    expect(toUnit(0, 'F')).toBe(32);
    expect(toUnit(100, 'F')).toBe(212);
    expect(toUnit(-40, 'F')).toBe(-40);
    expect(toUnit(7.5, 'F')).toBeCloseTo(45.5);
  });
  it('is the identity for ℃', () => {
    expect(toUnit(7.5, 'C')).toBe(7.5);
  });
  it('labels', () => {
    expect(unitSymbol('C')).toBe('℃');
    expect(unitSymbol('F')).toBe('°F');
  });
});

describe('pairs in ℉', () => {
  it('rounds after converting, then reduces', () => {
    // 20 / 10 ℃ = 68 / 50 ℉ -> 34 / 25
    expect(formatPair(toUnit(20, 'F'), toUnit(10, 'F'), 'fraction')).toBe('34 / 25');
    // 30 / 0 ℃ = 86 / 32 ℉ -> 43 / 16
    expect(formatPair(toUnit(30, 'F'), toUnit(0, 'F'), 'fraction')).toBe('43 / 16');
    expect(formatPair(toUnit(30, 'F'), toUnit(0, 'F'), 'decimal')).toBe('2.7');
  });
});

describe('convertForecast', () => {
  const f = {
    current: { time: '', label: '', icon: 'clear', temperature: 10, isDay: true },
    hourly: [{ time: '2026-12-19T10:00', label: '', icon: 'clear', temperature: 0, precipProbability: null }],
    daily: [{ date: '2026-12-19', label: '', icon: 'clear', max: 20, min: 10, precipProbability: null }],
  } as unknown as Forecast;
  it('converts every temperature and leaves ℃ untouched', () => {
    const c = convertForecast(f, 'F');
    expect(c.current.temperature).toBe(50);
    expect(c.hourly[0]!.temperature).toBe(32);
    expect(c.daily[0]).toMatchObject({ max: 68, min: 50 });
    expect(convertForecast(f, 'C')).toBe(f);
  });
});
