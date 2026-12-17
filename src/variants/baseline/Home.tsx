import { Pair } from '../../components/Pair';
import { formatDay } from '../../core/format';
import type { HomeProps } from '../types';

/** Unstyled reference implementation used to verify the data flow. */
export function BaselineHome({ place, forecast, mode, onModeChange }: HomeProps) {
  const today = forecast.daily[0];
  return (
    <main style={{ padding: 16, fontFamily: 'sans-serif' }}>
      <h1>{place.name}</h1>
      <p>
        {forecast.current.label} {forecast.current.temperature}℃
      </p>
      {today && (
        <p>
          今日 <Pair max={today.max} min={today.min} mode={mode} />
        </p>
      )}
      <button onClick={() => onModeChange(mode === 'fraction' ? 'decimal' : 'fraction')}>
        {mode === 'fraction' ? '小数' : '約分'}
      </button>
      <ul>
        {forecast.daily.map((d) => (
          <li key={d.date}>
            {formatDay(d.date)} {d.label} <Pair max={d.max} min={d.min} mode={mode} /> {d.precipProbability ?? '-'}%
          </li>
        ))}
      </ul>
    </main>
  );
}
