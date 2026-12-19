import { describe, expect, it } from 'vitest';
import { codeAtTemperature, dailyCodeFromHours, describeWeather } from '../src/data/weatherCode';

// 2026-12-20, Tokyo: the model said rain (63) all day; evening was 0.6-1.2 ℃.
const wetDay = [
  [51, 5.4], [55, 4.1], [55, 3.6], [61, 3.2], [55, 3.1], [61, 2.7], [63, 1.1], [63, 0.6],
  [63, 0.8], [63, 0.7], [61, 0.7], [61, 0.9], [55, 1.0], [53, 1.2], [53, 1.2],
].map(([code, temperature]) => ({ code: code!, temperature: temperature! }));

describe('snow correction', () => {
  it('turns cold rain into snow, みぞれ in between, and keeps warm rain', () => {
    expect(codeAtTemperature(63, 0.6)).toBe(73);
    expect(codeAtTemperature(65, 0.6)).toBe(75);
    expect(codeAtTemperature(63, 1.0)).toBe(73);
    expect(codeAtTemperature(63, 1.5)).toBe(68);
    expect(codeAtTemperature(63, 2.0)).toBe(68);
    expect(codeAtTemperature(63, 2.1)).toBe(63);
    expect(codeAtTemperature(3, -5)).toBe(3);
  });
  it('labels みぞれ with the snow icon', () => {
    expect(describeWeather(68)).toEqual({ label: 'みぞれ', icon: 'snow' });
  });
  it('summarizes a day by its wet hours', () => {
    expect(dailyCodeFromHours(63, wetDay)).toBe(73);
    expect(dailyCodeFromHours(63, wetDay.map((h) => ({ ...h, temperature: 5 })))).toBe(63);
    expect(dailyCodeFromHours(3, wetDay)).toBe(3);
  });
});
