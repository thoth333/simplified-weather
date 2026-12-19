/** WMO weather code -> Japanese label and an icon key (no emoji). */
export type IconKey =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'snow'
  | 'thunder';

interface Entry {
  label: string;
  icon: IconKey;
}

const TABLE: Record<number, Entry> = {
  0: { label: '快晴', icon: 'clear' },
  1: { label: '晴れ', icon: 'clear' },
  2: { label: '晴れ時々曇り', icon: 'partly-cloudy' },
  3: { label: '曇り', icon: 'cloudy' },
  45: { label: '霧', icon: 'fog' },
  48: { label: '霧氷', icon: 'fog' },
  51: { label: '弱い霧雨', icon: 'drizzle' },
  53: { label: '霧雨', icon: 'drizzle' },
  55: { label: '強い霧雨', icon: 'drizzle' },
  56: { label: '弱い着氷性の霧雨', icon: 'drizzle' },
  57: { label: '強い着氷性の霧雨', icon: 'drizzle' },
  61: { label: '弱い雨', icon: 'rain' },
  63: { label: '雨', icon: 'rain' },
  65: { label: '強い雨', icon: 'rain' },
  66: { label: '弱い着氷性の雨', icon: 'rain' },
  67: { label: '強い着氷性の雨', icon: 'rain' },
  68: { label: 'みぞれ', icon: 'snow' },
  71: { label: '弱い雪', icon: 'snow' },
  73: { label: '雪', icon: 'snow' },
  75: { label: '強い雪', icon: 'snow' },
  77: { label: '霧雪', icon: 'snow' },
  80: { label: '弱いにわか雨', icon: 'rain' },
  81: { label: 'にわか雨', icon: 'rain' },
  82: { label: '激しいにわか雨', icon: 'rain' },
  85: { label: 'にわか雪', icon: 'snow' },
  86: { label: '激しいにわか雪', icon: 'snow' },
  95: { label: '雷雨', icon: 'thunder' },
  96: { label: 'ひょうを伴う雷雨', icon: 'thunder' },
  99: { label: '激しいひょうを伴う雷雨', icon: 'thunder' },
};

export function describeWeather(code: number): Entry {
  return TABLE[code] ?? { label: '不明', icon: 'cloudy' };
}

// --- Snow correction -------------------------------------------------------
// The JMA model reports rain for cold precipitation (it returns snowfall = 0 even at 0.6 °C),
// while other apps and the JMA forecasts say snow. Correct by the surface temperature.
// The Java widget implements the same rules (Weather.java); shared cases: tests/weather.test.ts.

const WET = new Set([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82]);
const HEAVY = new Set([55, 57, 65, 67, 82]);
/** at or below this temperature (℃) precipitation falls as snow */
export const SNOW_MAX = 1.0;
/** above SNOW_MAX and up to this: みぞれ */
export const SLEET_MAX = 2.0;

/** WMO code for rain-like precipitation at this temperature: snow (73/75), みぞれ (68) or unchanged. */
export function codeAtTemperature(code: number, temperature: number): number {
  if (!WET.has(code)) return code;
  if (temperature <= SNOW_MAX) return HEAVY.has(code) ? 75 : 73;
  if (temperature <= SLEET_MAX) return 68;
  return code;
}

/** A day is snow (or みぞれ) when at least half of its wet hours are; otherwise the model's code stays. */
export function dailyCodeFromHours(code: number, hours: { code: number; temperature: number }[]): number {
  if (!WET.has(code)) return code;
  const wet = hours.filter((h) => WET.has(h.code));
  if (wet.length === 0) return code;
  const adjusted = wet.map((h) => codeAtTemperature(h.code, h.temperature));
  const snow = adjusted.filter((c) => c === 73 || c === 75).length;
  const sleet = adjusted.filter((c) => c === 68).length;
  if ((snow + sleet) * 2 < wet.length) return code;
  return snow * 2 >= snow + sleet ? 73 : 68;
}
