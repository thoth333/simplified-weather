import { upcomingHours } from '../core/hours';
import type { DayForecast, Forecast, HourForecast } from '../data/openMeteo';

export interface HomeModel {
  today: DayForecast;
  tomorrow: DayForecast | undefined;
  days: DayForecast[];
  hours: HourForecast[];
  night: boolean;
}

export function buildModel(forecast: Forecast): HomeModel {
  return {
    today: forecast.daily[0]!,
    tomorrow: forecast.daily[1],
    days: forecast.daily,
    hours: upcomingHours(forecast, 24),
    night: !forecast.current.isDay,
  };
}
