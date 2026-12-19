import { describe, expect, it } from 'vitest';
import { formatDay, formatLongDay, hourOf, parseDate } from '../src/core/format';

describe('format', () => {
  it('formats a date with weekday', () => {
    expect(formatDay('2026-12-17')).toBe('12/17(木)');
    expect(parseDate('2026-12-20').weekday).toBe('日');
  });
  it('extracts the hour', () => {
    expect(hourOf('2026-12-17T22:00')).toBe(22);
  });
});

import { formatMonthDay } from '../src/core/format';

describe('dates follow the display mode', () => {
  it('normal, fraction (reduced) and decimal', () => {
    expect(formatMonthDay('2026-12-18')).toBe('12/18');
    expect(formatMonthDay('2026-12-18', 'normal')).toBe('12/18');
    expect(formatMonthDay('2026-12-18', 'fraction')).toBe('2/3');
    expect(formatMonthDay('2026-12-20', 'fraction')).toBe('3/5');
    expect(formatMonthDay('2026-12-21', 'fraction')).toBe('4/7');
    expect(formatMonthDay('2026-12-18', 'decimal')).toBe('0.67');
    expect(formatMonthDay('2026-12-16', 'decimal')).toBe('0.75');
    expect(formatMonthDay('2026-01-31', 'decimal')).toBe('0.03');
    expect(formatDay('2026-12-18', 'fraction')).toBe('2/3(金)');
    expect(formatDay('2026-12-18', 'fraction', false)).toBe('2/3');
  });
});

describe('formatLongDay', () => {
  it('月日 in normal mode, the pair form otherwise; the weekday is optional', () => {
    expect(formatLongDay('2026-12-20')).toBe('12月20日(日)');
    expect(formatLongDay('2026-12-20', 'normal', false)).toBe('12月20日');
    expect(formatLongDay('2026-12-20', 'fraction')).toBe('3/5(日)');
    expect(formatLongDay('2026-12-20', 'decimal')).toBe('0.60(日)');
    expect(formatLongDay('2026-12-20', 'decimal', false)).toBe('0.60');
  });
});
