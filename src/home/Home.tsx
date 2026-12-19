import { CurrentLine } from '../components/CurrentLine';
import { GearButton, PlaceButton } from '../components/HeaderControls';
import { Icon } from '../components/Icon';
import { ModeSwitch } from '../components/ModeSwitch';
import { Pair } from '../components/Pair';
import { formatDay, formatLongDay, formatPop } from '../core/format';
import { buildModel, hourText, isDateLabel } from './model';
import type { HomeProps } from './types';
import './style.css';

export function Home({ place, forecast, mode, dateMode, showWeekday, unit, onModeChange, showSwitch }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="home">
      <div className="home-top">
        <span className="home-place">
          <PlaceButton name={place.name} />
        </span>
        <GearButton />
      </div>
      <section className={`tb-hero ${showSwitch ? '' : 'no-switch'}`}>
        <div className="tb-date">{formatLongDay(m.today.date, dateMode, showWeekday)}</div>
        <Pair max={m.today.max} min={m.today.min} mode={mode} unit={unit} className="tb-pair" />
        <div className="tb-cond">
          <Icon kind={forecast.current.icon} night={m.night} size={36} />
          <span>{forecast.current.label}</span>
          <span className="tb-pop">降水 {formatPop(m.hours[0]?.precipProbability ?? null)}</span>
        </div>
        <CurrentLine forecast={forecast} unit={unit} className="tb-now" />
        {showSwitch && <ModeSwitch mode={mode} onChange={onModeChange} />}
      </section>
      <section className="ta-card ta-hours">
        {m.hours.map((h) => (
          <div key={h.time} className="ta-h">
            <span className={`ta-ht ${isDateLabel(h) ? 'ta-date' : ''}`}>{hourText(h, '', dateMode)}</span>
            <Icon kind={h.icon} night={h.night} size={26} />
            <span>{Math.round(h.temperature)}</span>
            <span className="ta-hp">{formatPop(h.precipProbability)}</span>
          </div>
        ))}
      </section>
      <section className="tb-sec">
        {m.days.slice(1).map((d) => (
          <div key={d.date} className="tb-row">
            <span>{formatDay(d.date, dateMode, showWeekday)}</span>
            <Icon kind={d.icon} size={28} />
            <Pair max={d.max} min={d.min} mode={mode} unit={unit} className="tb-rp" />
            <span className="tb-rq">{formatPop(d.precipProbability)}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
