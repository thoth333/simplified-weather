import { describe, expect, it } from 'vitest';
import {
  compactStations,
  distanceKm,
  fetchObservation,
  nearestStation,
  stampFromLatest,
  withObservation,
  type Station,
} from '../src/data/amedas';
import type { Forecast } from '../src/data/openMeteo';

const table = {
  '44132': { elems: '11111111', lat: [35, 41.5], lon: [139, 45], kjName: '東京' },
  '44001': { elems: '01000000', lat: [35, 42], lon: [139, 46], kjName: '雨量のみ' },
  '47662': { elems: '11111111', lat: [43, 3.7], lon: [141, 19.7], kjName: '札幌' },
};

describe('helpers', () => {
  it('keeps only stations with temperature', () => {
    const s = compactStations(table);
    expect(s.map((x) => x.id)).toEqual(['44132', '47662']);
    expect(s[0]!.latitude).toBeCloseTo(35.6917, 3);
  });
  it('computes distance', () => {
    expect(distanceKm(35.6895, 139.6917, 35.6895, 139.6917)).toBe(0);
    expect(distanceKm(35.6895, 139.6917, 34.6937, 135.5023)).toBeGreaterThan(380);
  });
  it('builds the map stamp from latest_time', () => {
    expect(stampFromLatest('2026-12-18T00:30:00+09:00\n')).toBe('20261218003000');
    expect(() => stampFromLatest('garbage')).toThrow();
  });
});

describe('nearestStation', () => {
  const stations: Station[] = [
    { id: 'a', name: 'near-no-data', latitude: 35.69, longitude: 139.69 },
    { id: 'b', name: 'next', latitude: 35.75, longitude: 139.7 },
    { id: 'c', name: 'far', latitude: 43, longitude: 141 },
  ];
  const point = { latitude: 35.6895, longitude: 139.6917 };
  it('skips stations without a valid temperature', () => {
    const r = nearestStation(stations, point, (id) => (id === 'a' ? null : 5));
    expect(r?.station.id).toBe('b');
  });
  it('returns null when everything is too far', () => {
    expect(nearestStation(stations, point, (id) => (id === 'c' ? 3 : null))).toBeNull();
  });
});

describe('fetchObservation', () => {
  const mem = new Map<string, string>();
  const storage = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
  const calls: string[] = [];
  const f = (async (url: string) => {
    calls.push(url);
    const ok = (body: unknown, text = false) =>
      ({ ok: true, status: 200, json: async () => body, text: async () => (text ? String(body) : JSON.stringify(body)) }) as Response;
    if (url.endsWith('amedastable.json')) return ok(table);
    if (url.endsWith('latest_time.txt')) return ok('2026-12-18T00:30:00+09:00', true);
    if (url.endsWith('20261218003000.json')) return ok({ '44132': { temp: [7, 0] }, '47662': { temp: [1.1, 0] } });
    throw new Error('unexpected ' + url);
  }) as unknown as typeof fetch;

  it('returns the nearest station temperature and caches the station table', async () => {
    const obs = await fetchObservation({ latitude: 35.6895, longitude: 139.6917 }, f, storage);
    expect(obs).toMatchObject({ temperature: 7, station: '東京' });
    expect(obs!.distanceKm).toBeLessThan(10);
    await fetchObservation({ latitude: 35.6895, longitude: 139.6917 }, f, storage);
    expect(calls.filter((u) => u.endsWith('amedastable.json'))).toHaveLength(1);
  });
  it('returns null far from every station', async () => {
    expect(await fetchObservation({ latitude: 20, longitude: 120 }, f, storage)).toBeNull();
  });
});

describe('withObservation', () => {
  const forecast = { current: { time: 't', label: '晴れ', icon: 'clear', temperature: 4.6, isDay: false }, hourly: [], daily: [] } as Forecast;
  it('swaps in the observed temperature and station', () => {
    const r = withObservation(forecast, { temperature: 7, station: '東京', distanceKm: 3 });
    expect(r.current).toMatchObject({ temperature: 7, station: '東京', label: '晴れ' });
  });
  it('keeps the forecast when there is no observation', () => {
    expect(withObservation(forecast, null)).toBe(forecast);
  });
});
