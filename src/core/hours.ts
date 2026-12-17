import type { Forecast, HourForecast } from '../data/openMeteo';

/** The next `count` hourly entries starting from the current hour. */
export function upcomingHours(forecast: Forecast, count: number): HourForecast[] {
  const from = forecast.current.time.slice(0, 13) + ':00';
  const start = forecast.hourly.findIndex((h) => h.time >= from);
  return start < 0 ? [] : forecast.hourly.slice(start, start + count);
}
