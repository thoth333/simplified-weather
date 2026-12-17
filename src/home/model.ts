import { upcomingHours } from '../core/hours';
import { hourOf } from '../core/format';
import type { DayForecast, Forecast, HourForecast } from '../data/openMeteo';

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
  const hours = upcomingHours(forecast, 24).map<HourView>((h, i) =>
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

/** "現在" for the first hour, otherwise the hour with an optional suffix ("23時"). */
export function hourText(h: HourView, suffix = ''): string {
  return h.isNow ? '現在' : `${hourOf(h.time)}${suffix}`;
}
