import { CurrentLine } from '../../components/CurrentLine';
import { Icon } from '../../components/Icon';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { ModeSwitch } from '../../components/ModeSwitch';
import { Pair } from '../../components/Pair';
import { formatDay, formatLongDay, formatPop, hourOf } from '../../core/format';
import { buildModel, hourText } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** Yahoo-style colors, but whitespace and hairlines only. */
export function YahooCHome({ place, forecast, mode, onModeChange, rootClass = '', bigSwitch, showSwitch = true }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className={`v-yahoo yc ${rootClass}`}>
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
        {bigSwitch && showSwitch && <ModeSwitch mode={mode} onChange={onModeChange} />}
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
      <ul className="yc-week">
        {m.days.map((d) => (
          <li key={d.date}>
            <span className="yc-wd">{formatDay(d.date)}</span>
            <Icon kind={d.icon} size={26} />
            <Pair max={d.max} min={d.min} mode={mode} className="yc-wp" />
            <span className="yc-wq">{formatPop(d.precipProbability)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
