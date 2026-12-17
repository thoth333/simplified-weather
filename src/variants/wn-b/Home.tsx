import { CurrentLine } from '../../components/CurrentLine';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { Pair } from '../../components/Pair';
import { Tile } from '../../components/Tile';
import { formatDay, formatPop, hourOf } from '../../core/format';
import { buildModel, hourText } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** Weathernews colors and tiles, as a vertical list. */
export function WnBHome({ place, forecast, mode }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="v-wn wb">
      <header className="wb-bar">
        <span><PlaceButton name={place.name} /></span>
        <GearButton />
      </header>
      <section className="wb-hero">
        <Tile kind={m.today.icon} night={m.night} size={84} />
        <div>
          <div className="wb-label">{m.today.label}</div>
          <Pair max={m.today.max} min={m.today.min} mode={mode} className="wb-pair" />
          <div className="wb-sub">降水 {formatPop(m.today.precipProbability)}</div>
          <CurrentLine forecast={forecast} />
        </div>
      </section>
      <div className="wb-hours">
        {m.hours.slice(0, 8).map((h) => (
          <div key={h.time}>
            <span>{hourText(h, '時')}</span>
            <Tile kind={h.icon} night={hourOf(h.time) >= 18 || hourOf(h.time) < 6} size={36} />
            <b>{Math.round(h.temperature)}</b>
          </div>
        ))}
      </div>
      <ul className="wb-list">
        {m.days.slice(1).map((d) => (
          <li key={d.date}>
            <span className="wb-d">{formatDay(d.date)}</span>
            <Tile kind={d.icon} size={40} />
            <Pair max={d.max} min={d.min} mode={mode} className="wb-p" />
            <span className="wb-q">{formatPop(d.precipProbability)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
