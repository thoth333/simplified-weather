import { useEffect, useState } from 'react';
import type { Mode } from '../core/simplify';
import type { Unit } from '../core/unit';
import type { NotifyConfig } from './notify';

const KEY = 'simplified-weather.settings.v1';

export interface Settings {
  mode: Mode;
  /** how month/day is written in the lists (same three forms as the temperatures, set separately) */
  dateMode: Mode;
  /** write the weekday after dates (app, widgets and notification) */
  showWeekday: boolean;
  /** the daily notification */
  notify: NotifyConfig;
  /** temperature unit: ℃ or ℉ */
  unit: Unit;
  /** keep the unit (℃ / °F) on reduced pairs */
  fractionUnit: boolean;
  /** show the large 通常/約分/小数 switch on the home screen */
  showSwitch: boolean;
  /** 'system' follows the OS */
  theme: 'system' | 'light' | 'dark';
}

const DEFAULTS: Settings = { mode: 'fraction', dateMode: 'normal', showWeekday: true, notify: { enabled: false, time: '07:00', mode: 'fraction', dateMode: 'normal', weekday: true }, unit: 'C', theme: 'light', fractionUnit: true, showSwitch: false };

function merge(saved: Partial<Settings>): Settings {
  return { ...DEFAULTS, ...saved, notify: { ...DEFAULTS.notify, ...saved.notify } };
}

function load(): Settings {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? merge(JSON.parse(raw)) : DEFAULTS;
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
