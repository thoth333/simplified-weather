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
