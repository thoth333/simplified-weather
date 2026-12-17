import { CurrentLine } from '../../components/CurrentLine';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { Pair } from '../../components/Pair';
import { Tile } from '../../components/Tile';
import { formatDay, formatPop } from '../../core/format';
import { buildModel } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** Weathernews widget look: a grid of day tiles. */
export function WnCHome({ place, forecast, mode }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="v-wn wc">
      <header className="wc-bar">
        <span><PlaceButton name={place.name} /></span>
        <GearButton />
      </header>
      <div className="wc-grid">
        {m.days.map((d, i) => (
          <div key={d.date} className={i === 0 ? 'wc-cell wc-first' : 'wc-cell'}>
            <div className="wc-d">{i === 0 ? '今日' : formatDay(d.date)}</div>
            <Tile kind={d.icon} night={i === 0 && m.night} size={i === 0 ? 64 : 52} />
            <div className="wc-q">{formatPop(d.precipProbability)}</div>
            <Pair max={d.max} min={d.min} mode={mode} className="wc-p" />
            {i === 0 && <CurrentLine forecast={forecast} />}
          </div>
        ))}
      </div>
    </div>
  );
}
