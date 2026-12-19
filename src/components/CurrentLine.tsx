import { unitSymbol, type Unit } from '../core/unit';
import type { Forecast } from '../data/openMeteo';

/** "現在 7.0℃" */
export function CurrentLine({ forecast, unit = 'C', className = '' }: { forecast: Forecast; unit?: Unit; className?: string }) {
  return <div className={`now-line ${className}`}>現在 {forecast.current.temperature.toFixed(1)}{unitSymbol(unit)}</div>;
}
