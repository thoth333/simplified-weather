import type { Forecast } from '../data/openMeteo';

/** "現在 7.0℃" with the observing station when the value is a measurement. */
export function CurrentLine({ forecast, className = '' }: { forecast: Forecast; className?: string }) {
  const c = forecast.current;
  return (
    <div className={`now-line ${className}`}>
      現在 {c.temperature.toFixed(1)}℃{c.station && <small>アメダス {c.station}</small>}
    </div>
  );
}
