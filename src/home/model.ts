import { upcomingHours } from '../core/hours';
import { formatMonthDay, hourOf } from '../core/format';
import type { Mode } from '../core/simplify';
import type { DayForecast, Forecast, HourForecast } from '../data/openMeteo';

/** how many hours ahead the hourly strip scrolls */
export const HOURS_SHOWN = 48;

export interface HourView extends HourForecast {
  /** the first entry: shown as "現在" with the observed temperature */
  isNow: boolean;
  night: boolean;
}

export interface HomeModel {
  today: DayForecast;
  tomorrow: DayForecast | undefined;
  days: DayForecast[];
  hours: HourView[];
  night: boolean;
}

export function buildModel(forecast: Forecast): HomeModel {
  const hours = upcomingHours(forecast, HOURS_SHOWN).map<HourView>((h, i) =>
    ({ ...h, isNow: i === 0, night: hourOf(h.time) >= 18 || hourOf(h.time) < 6, ...(i === 0 ? { temperature: forecast.current.temperature } : {}) }),
  );
  return {
    today: forecast.daily[0]!,
    tomorrow: forecast.daily[1],
    days: forecast.daily,
    hours,
    night: !forecast.current.isDay,
  };
}

/** true when hourText shows the date (the first hour of a day) */
export const isDateLabel = (h: HourView) => !h.isNow && hourOf(h.time) === 0;

/** "現在" for the first hour, the date ("12/20") at midnight, otherwise the hour with an optional suffix ("23時"). */
export function hourText(h: HourView, suffix = '', mode: Mode = 'normal'): string {
  if (h.isNow) return '現在';
  const hour = hourOf(h.time);
  if (hour === 0) {
    return formatMonthDay(h.time.slice(0, 10), mode);
  }
  return `${hour}${suffix}`;
}
