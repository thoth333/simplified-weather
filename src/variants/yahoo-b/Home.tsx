import { CurrentLine } from '../../components/CurrentLine';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { Icon } from '../../components/Icon';
import { Pair } from '../../components/Pair';
import { formatDay, formatLongDay, formatPop } from '../../core/format';
import { buildModel, hourText } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** Top half identical to Y-C; the weekly section is a 3-column grid. */
export function YahooBHome({ place, forecast, mode }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="v-yahoo yc yb">
      <div className="yc-top">
        <span className="yc-place"><PlaceButton name={place.name} /></span>
        <GearButton />
      </div>
      <div className="yc-hero">
        <div className="yc-date">{formatLongDay(m.today.date)}</div>
        <Pair max={m.today.max} min={m.today.min} mode={mode} className="yc-pair" />
        <div className="yc-cond">
          <Icon kind={m.today.icon} night={m.night} size={28} />
          <span>{m.today.label}</span>
        </div>
        <CurrentLine forecast={forecast} className="yc-now" />
      </div>
      <ul className="yc-hours">
        {m.hours.slice(0, 8).map((h) => (
          <li key={h.time}>
            <span>{hourText(h, '時')}</span>
            <Icon kind={h.icon} night={h.time.slice(11, 13) >= '18' || h.time.slice(11, 13) < '06'} size={24} />
            <span>{Math.round(h.temperature)}℃</span>
          </li>
        ))}
      </ul>
      <div className="yb-date">週間天気</div>
      <div className="yb-grid">
        {m.days.slice(1).map((d) => (
          <div key={d.date} className="yb-day">
            <div className="yb-dd">{formatDay(d.date)}</div>
            <Icon kind={d.icon} size={32} />
            <Pair max={d.max} min={d.min} mode={mode} className="yb-dp" />
            <div className="yb-dq">{formatPop(d.precipProbability)}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
