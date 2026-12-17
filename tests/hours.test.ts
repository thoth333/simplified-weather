import { describe, expect, it } from 'vitest';
import { upcomingHours } from '../src/core/hours';
import type { Forecast } from '../src/data/openMeteo';

const h = (time: string) => ({ time, label: '', icon: 'clear' as const, temperature: 1, precipProbability: null });
const forecast = {
  current: { time: '2026-12-17T22:45', label: '', icon: 'clear', temperature: 1, isDay: false },
  hourly: ['21:00', '22:00', '23:00'].map((t) => h(`2026-12-17T${t}`)).concat(h('2026-12-18T00:00')),
  daily: [],
} as Forecast;

describe('upcomingHours', () => {
  it('starts at the current hour', () => {
    expect(upcomingHours(forecast, 2).map((x) => x.time)).toEqual(['2026-12-17T22:00', '2026-12-17T23:00']);
  });
  it('returns fewer when the data runs out', () => {
    expect(upcomingHours(forecast, 10)).toHaveLength(3);
  });
});
