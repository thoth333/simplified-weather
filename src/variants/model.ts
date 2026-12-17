import { upcomingHours } from '../core/hours';
import { hourOf } from '../core/format';
import type { DayForecast, Forecast, HourForecast } from '../data/openMeteo';

export interface HourView extends HourForecast {
  /** the first entry: shown as "現在" with the observed temperature when available */
  isNow: boolean;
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
    i === 0 ? { ...h, isNow: true, temperature: forecast.current.temperature } : { ...h, isNow: false },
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
