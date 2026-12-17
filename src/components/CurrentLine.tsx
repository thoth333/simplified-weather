import type { Forecast } from '../data/openMeteo';

/** "現在 7.0℃" */
export function CurrentLine({ forecast, className = '' }: { forecast: Forecast; className?: string }) {
  return <div className={`now-line ${className}`}>現在 {forecast.current.temperature.toFixed(1)}℃</div>;
}
