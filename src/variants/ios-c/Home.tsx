import { ModeToggle } from '../../components/ModeToggle';
import { Pair } from '../../components/Pair';
import { formatDay, formatPop } from '../../core/format';
import { buildModel } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** Near-black, type only: no icons, no cards. */
export function IosCHome({ place, forecast, mode, onModeChange }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="v-ios ic">
      <div className="ic-top">
        <span>{place.name}</span>
        <ModeToggle mode={mode} onChange={onModeChange} />
      </div>
      <Pair max={m.today.max} min={m.today.min} mode={mode} className="ic-pair" />
      <div className="ic-label">{m.today.label}</div>
      <ul className="ic-list">
        {m.days.slice(1).map((d) => (
          <li key={d.date}>
            <span>{formatDay(d.date)}</span>
            <span className="ic-l">{d.label}</span>
            <Pair max={d.max} min={d.min} mode={mode} />
            <span className="ic-q">{formatPop(d.precipProbability)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
