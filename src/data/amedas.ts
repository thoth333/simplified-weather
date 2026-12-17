import type { Forecast } from './openMeteo';

/**
 * Observed temperature from the JMA AMeDAS network (public JSON used by the
 * JMA website; not an officially documented API, so every caller must be
 * ready to fall back to the model value).
 */
const BASE = 'https://www.jma.go.jp/bosai/amedas';
const TABLE_KEY = 'simplified-weather.amedas-stations.v1';
const TABLE_TTL_MS = 30 * 24 * 3600 * 1000;
export const MAX_DISTANCE_KM = 30;

export interface Station {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
}

export interface Observation {
  temperature: number;
  station: string;
  distanceKm: number;
}

type Fetch = typeof fetch;
interface StorageLike {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}

const deg = ([d, m]: [number, number]) => d + m / 60;

export function distanceKm(aLat: number, aLon: number, bLat: number, bLon: number): number {
  const r = (x: number) => (x * Math.PI) / 180;
  const h =
    Math.sin(r(bLat - aLat) / 2) ** 2 + Math.cos(r(aLat)) * Math.cos(r(bLat)) * Math.sin(r(bLon - aLon) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/** Keeps only stations that measure temperature (elems[0] === "1"). */
export function compactStations(table: Record<string, any>): Station[] {
  return Object.entries(table)
    .filter(([, s]) => s.elems?.[0] === '1')
    .map(([id, s]) => ({ id, name: s.kjName, latitude: deg(s.lat), longitude: deg(s.lon) }));
}

/** "2026-12-18T00:30:00+09:00" -> "20261218003000" (the text is already JST). */
export function stampFromLatest(text: string): string {
  const m = text.trim().match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) throw new Error(`unexpected latest_time: ${text}`);
  return `${m[1]}${m[2]}${m[3]}${m[4]}${m[5]}00`;
}

/** Nearest station (within maxKm) that has a valid temperature in `observed`. */
export function nearestStation(
  stations: Station[],
  point: { latitude: number; longitude: number },
  temperatureOf: (id: string) => number | null,
  maxKm = MAX_DISTANCE_KM,
): { station: Station; distanceKm: number; temperature: number } | null {
  let best: { station: Station; distanceKm: number; temperature: number } | null = null;
  for (const s of stations) {
    const d = distanceKm(point.latitude, point.longitude, s.latitude, s.longitude);
    if (d > maxKm || (best && d >= best.distanceKm)) continue;
    const t = temperatureOf(s.id);
    if (t != null) best = { station: s, distanceKm: d, temperature: t };
  }
  return best;
}

async function loadStations(fetchImpl: Fetch, storage?: StorageLike): Promise<Station[]> {
  try {
    const raw = storage?.getItem(TABLE_KEY);
    if (raw) {
      const saved = JSON.parse(raw) as { savedAt: number; stations: Station[] };
      if (Date.now() - saved.savedAt < TABLE_TTL_MS && saved.stations.length) return saved.stations;
    }
  } catch {
    /* ignore a broken cache */
  }
  const res = await fetchImpl(`${BASE}/const/amedastable.json`);
  if (!res.ok) throw new Error(`amedas table HTTP ${res.status}`);
  const stations = compactStations(await res.json());
  try {
    storage?.setItem(TABLE_KEY, JSON.stringify({ savedAt: Date.now(), stations }));
  } catch {
    /* storage full: skip caching */
  }
  return stations;
}

/** Observed temperature at the nearest AMeDAS station, or null if none is close enough. */
export async function fetchObservation(
  point: { latitude: number; longitude: number },
  fetchImpl: Fetch = fetch,
  storage: StorageLike | undefined = typeof localStorage === 'undefined' ? undefined : localStorage,
): Promise<Observation | null> {
  const [stations, latestRes] = await Promise.all([
    loadStations(fetchImpl, storage),
    fetchImpl(`${BASE}/data/latest_time.txt`),
  ]);
  if (!latestRes.ok) throw new Error(`amedas latest HTTP ${latestRes.status}`);
  const stamp = stampFromLatest(await latestRes.text());
  const mapRes = await fetchImpl(`${BASE}/data/map/${stamp}.json`);
  if (!mapRes.ok) throw new Error(`amedas map HTTP ${mapRes.status}`);
  const map = (await mapRes.json()) as Record<string, { temp?: [number | null, number] }>;
  const hit = nearestStation(stations, point, (id) => {
    const t = map[id]?.temp;
    return t && t[0] != null && t[1] === 0 ? t[0] : null;
  });
  return hit && { temperature: hit.temperature, station: hit.station.name, distanceKm: hit.distanceKm };
}

/** Replaces the model's current temperature with the observation (keeps weather label/icon). */
export function withObservation(forecast: Forecast, obs: Observation | null): Forecast {
  if (!obs) return forecast;
  return { ...forecast, current: { ...forecast.current, temperature: obs.temperature, station: obs.station } };
}
