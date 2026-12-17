import { describe, expect, it } from 'vitest';
import { fetchForecast, searchPlaces } from '../src/data/openMeteo';

const mainBody = {
  current: { time: '2026-12-17T22:45', temperature_2m: 4.7, weather_code: 1, is_day: 0 },
  hourly: {
    time: ['2026-12-17T00:00', '2026-12-17T01:00'],
    temperature_2m: [5.1, null],
    weather_code: [3, 3],
  },
  daily: {
    time: ['2026-12-17', '2026-12-18'],
    weather_code: [61, 0],
    temperature_2m_max: [6.2, 15.4],
    temperature_2m_min: [4.4, 2.9],
  },
};
const precipBody = {
  hourly: { time: ['2026-12-17T00:00'], precipitation_probability: [30] },
  daily: { time: ['2026-12-17', '2026-12-18'], precipitation_probability_max: [100, 0] },
};

const json = (body: unknown, ok = true) =>
  ({ ok, status: ok ? 200 : 500, json: async () => body }) as Response;

describe('fetchForecast', () => {
  it('merges JMA temperatures with default-model precipitation probability', async () => {
    const f = (async (url: string) =>
      json(url.includes('jma_seamless') ? mainBody : precipBody)) as unknown as typeof fetch;
    const r = await fetchForecast({ latitude: 35.7, longitude: 139.7 }, f);
    expect(r.current.label).toBe('晴れ');
    expect(r.hourly).toHaveLength(1); // null temperature dropped
    expect(r.hourly[0]?.precipProbability).toBe(30);
    expect(r.daily.map((d) => d.precipProbability)).toEqual([100, 0]);
    expect(r.daily[0]?.label).toBe('弱い雨');
  });

  it('still returns data when the precipitation request fails', async () => {
    const f = (async (url: string) =>
      url.includes('jma_seamless') ? json(mainBody) : json({}, false)) as unknown as typeof fetch;
    const r = await fetchForecast({ latitude: 35.7, longitude: 139.7 }, f);
    expect(r.daily.every((d) => d.precipProbability === null)).toBe(true);
  });

  it('throws when the main request fails', async () => {
    const f = (async () => json({}, false)) as unknown as typeof fetch;
    await expect(fetchForecast({ latitude: 0, longitude: 0 }, f)).rejects.toThrow();
  });
});

describe('searchPlaces', () => {
  it('keeps only places in Japan', async () => {
    const f = (async () =>
      json({
        results: [
          { name: '東京都', latitude: 35.7, longitude: 139.7, country_code: 'JP', admin1: '東京都' },
          { name: 'Tokyo', latitude: -8.4, longitude: 147.2, country_code: 'PG', admin1: 'Morobe' },
        ],
      })) as unknown as typeof fetch;
    const r = await searchPlaces('東京', f);
    expect(r).toHaveLength(1);
    expect(r[0]?.area).toBe('東京都');
  });
  it('returns empty for a blank query without calling the API', async () => {
    const f = (async () => {
      throw new Error('should not be called');
    }) as unknown as typeof fetch;
    expect(await searchPlaces('  ', f)).toEqual([]);
  });
});

describe('searchPlaces suffix fallback', () => {
  it('also tries 市 and 区 for a bare name and merges without duplicates', async () => {
    const seen: string[] = [];
    const f = (async (url: string) => {
      const name = new URL(url).searchParams.get('name')!;
      seen.push(name);
      if (name === '大阪市')
        return json({ results: [{ name: '大阪市', latitude: 34.69, longitude: 135.5, country_code: 'JP', admin1: '大阪府' }] });
      return json({});
    }) as unknown as typeof fetch;
    const r = await searchPlaces('大阪', f);
    expect(seen.sort()).toEqual(['大阪', '大阪区', '大阪市']);
    expect(r.map((p) => p.name)).toEqual(['大阪市']);
  });
  it('does not append a suffix when one is already present', async () => {
    const seen: string[] = [];
    const f = (async (url: string) => {
      seen.push(new URL(url).searchParams.get('name')!);
      return json({});
    }) as unknown as typeof fetch;
    await searchPlaces('新宿区', f);
    expect(seen).toEqual(['新宿区']);
  });
  it('throws when every request fails', async () => {
    const f = (async () => json({}, false)) as unknown as typeof fetch;
    await expect(searchPlaces('大阪', f)).rejects.toThrow();
  });
});
