import { codeAtTemperature, dailyCodeFromHours, describeWeather, type IconKey } from './weatherCode';

const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

export interface Place {
  name: string;
  /** prefecture / ward etc., for disambiguation */
  area: string;
  latitude: number;
  longitude: number;
  /** the "現在地" entry: coordinates follow the device and are never saved as a favorite */
  gps?: boolean;
}

export interface DayForecast {
  date: string; // YYYY-MM-DD (Asia/Tokyo)
  label: string;
  icon: IconKey;
  max: number;
  min: number;
  precipProbability: number | null;
}

export interface HourForecast {
  time: string; // YYYY-MM-DDTHH:mm (Asia/Tokyo)
  label: string;
  icon: IconKey;
  temperature: number;
  precipProbability: number | null;
}

export interface Forecast {
  /** station is set when temperature is an AMeDAS observation instead of the model value */
  current: { time: string; label: string; icon: IconKey; temperature: number; isDay: boolean; station?: string };
  hourly: HourForecast[];
  daily: DayForecast[];
}

type Fetch = typeof fetch;

/**
 * Temperatures and weather codes come from the JMA model (jma_seamless).
 * That model has no precipitation probability, so it is fetched separately
 * from the default model and merged by timestamp. If that request fails the
 * probabilities are simply null.
 */
export async function fetchForecast(
  place: Pick<Place, 'latitude' | 'longitude'>,
  fetchImpl: Fetch = fetch,
): Promise<Forecast> {
  const base = {
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    timezone: 'Asia/Tokyo',
    forecast_days: '7',
  };

  const main = new URLSearchParams({
    ...base,
    models: 'jma_seamless',
    current: 'temperature_2m,weather_code,is_day',
    hourly: 'temperature_2m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min',
  });
  const precip = new URLSearchParams({
    ...base,
    hourly: 'precipitation_probability',
    daily: 'precipitation_probability_max',
  });

  const [mainRes, precipRes] = await Promise.allSettled([
    getJson(`${FORECAST_URL}?${main}`, fetchImpl),
    getJson(`${FORECAST_URL}?${precip}`, fetchImpl),
  ]);
  if (mainRes.status === 'rejected') throw mainRes.reason;

  const m = mainRes.value;
  const p = precipRes.status === 'fulfilled' ? precipRes.value : null;

  const hourlyProb = new Map<string, number | null>();
  p?.hourly?.time?.forEach((t: string, i: number) =>
    hourlyProb.set(t, p.hourly.precipitation_probability?.[i] ?? null),
  );
  const dailyProb = new Map<string, number | null>();
  p?.daily?.time?.forEach((t: string, i: number) =>
    dailyProb.set(t, p.daily.precipitation_probability_max?.[i] ?? null),
  );

  const cur = describeWeather(codeAtTemperature(m.current.weather_code, m.current.temperature_2m));
  const hourCodes = (m.hourly.time as string[]).map((time, i) => ({
    time,
    code: m.hourly.weather_code[i] as number,
    temperature: m.hourly.temperature_2m[i] as number | null,
  }));
  return {
    current: {
      time: m.current.time,
      label: cur.label,
      icon: cur.icon,
      temperature: m.current.temperature_2m,
      isDay: m.current.is_day === 1,
    },
    hourly: (m.hourly.time as string[]).flatMap((time, i) => {
      const temperature = m.hourly.temperature_2m[i];
      if (temperature == null) return [];
      const w = describeWeather(codeAtTemperature(m.hourly.weather_code[i], temperature));
      return [{ time, label: w.label, icon: w.icon, temperature, precipProbability: hourlyProb.get(time) ?? null }];
    }),
    daily: (m.daily.time as string[]).flatMap((date, i) => {
      const max = m.daily.temperature_2m_max[i];
      const min = m.daily.temperature_2m_min[i];
      if (max == null || min == null) return [];
      const ofDay = hourCodes.filter((h) => h.time.startsWith(date) && h.temperature != null) as { code: number; temperature: number }[];
      const w = describeWeather(dailyCodeFromHours(m.daily.weather_code[i], ofDay));
      return [{ date, label: w.label, icon: w.icon, max, min, precipProbability: dailyProb.get(date) ?? null }];
    }),
  };
}

/**
 * Search places in Japan by name.
 * The geocoder needs full names ("札幌" finds nothing, "札幌市" does), so a bare
 * name is also tried with 市 and 区 appended and the results are merged.
 */
export async function searchPlaces(query: string, fetchImpl: Fetch = fetch): Promise<Place[]> {
  const q = query.trim();
  if (!q) return [];
  const queries = /[市区町村郡都道府県]$/.test(q) ? [q] : [q, `${q}市`, `${q}区`];
  const batches = await Promise.all(queries.map((name) => searchOnce(name, fetchImpl).catch(() => null)));
  if (batches.every((b) => b === null)) throw new Error('place search failed');
  const seen = new Set<string>();
  const out: Place[] = [];
  for (const place of batches.flatMap((b) => b ?? [])) {
    const key = `${place.latitude.toFixed(3)},${place.longitude.toFixed(3)}`;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(place);
    }
  }
  return out;
}

async function searchOnce(name: string, fetchImpl: Fetch): Promise<Place[]> {
  // The API's countryCode filter is not reliable, so filter on our side.
  const params = new URLSearchParams({ name, language: 'ja', count: '30' });
  const json = await getJson(`${GEOCODING_URL}?${params}`, fetchImpl);
  const results: any[] = json.results ?? [];
  return results
    .filter((r) => r.country_code === 'JP')
    .map((r) => ({
      name: r.name,
      area: [r.admin1, r.admin2].filter(Boolean).join(' '),
      latitude: r.latitude,
      longitude: r.longitude,
    }));
}

async function getJson(url: string, fetchImpl: Fetch): Promise<any> {
  const res = await fetchImpl(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return res.json();
}
