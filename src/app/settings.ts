import { useEffect, useState } from 'react';
import type { Mode } from '../core/simplify';

const KEY = 'simplified-weather.settings.v1';

export interface Settings {
  mode: Mode;
  /** temporary: chosen design variant id (for comparing on the device) */
  variant: string;
  /** keep the ℃ unit on reduced pairs (undecided: kept on while designing) */
  fractionUnit: boolean;
  /** show the large 通常/約分/小数 switch on variants that have it */
  showSwitch: boolean;
  /** 'system' follows the OS */
  theme: 'system' | 'light' | 'dark';
}

// Dark mode is postponed: light only until the light designs are settled.
const DEFAULTS: Settings = { mode: 'fraction', theme: 'light', variant: 'tenki-b', fractionUnit: true, showSwitch: true };

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...DEFAULTS, ...JSON.parse(raw) } : DEFAULTS;
  } catch {
    return DEFAULTS;
  }
}

export function useSettings() {
  const [settings, setSettings] = useState<Settings>(load);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(settings));
  }, [settings]);
  return [settings, (patch: Partial<Settings>) => setSettings((s) => ({ ...s, ...patch }))] as const;
}

export function useResolvedTheme(theme: Settings['theme']): 'light' | 'dark' {
  const query = '(prefers-color-scheme: dark)';
  const [systemDark, setSystemDark] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const on = () => setSystemDark(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
}
