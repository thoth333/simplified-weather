import { describe, expect, it } from 'vitest';
import { formatDay, hourOf, parseDate } from '../src/core/format';

describe('format', () => {
  it('formats a date with weekday', () => {
    expect(formatDay('2026-12-17')).toBe('12/17(木)');
    expect(parseDate('2026-12-20').weekday).toBe('日');
  });
  it('extracts the hour', () => {
    expect(hourOf('2026-12-17T22:00')).toBe(22);
  });
});
