import { CurrentLine } from '../../components/CurrentLine';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { Icon } from '../../components/Icon';
import { ModeSwitch } from '../../components/ModeSwitch';
import { Pair } from '../../components/Pair';
import { formatDay, formatLongDay, formatPop } from '../../core/format';
import { buildModel, hourText } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** tenki.jp-style: one hero card with today centered and tomorrow underneath. */
export function TenkiAHome({ place, forecast, mode, onModeChange, rootClass = '', bigSwitch, showSwitch = true }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className={`v-tenki ta ${rootClass}`}>
      <header className="ta-head">
        <span className="ta-pill">
          <PlaceButton name={place.name} />
        </span>
        <GearButton />
      </header>
      <section className="ta-card ta-hero">
        <div className="ta-lab">
          {formatLongDay(m.today.date)}
        </div>
        <Pair max={m.today.max} min={m.today.min} mode={mode} className="ta-pair" />
        <div className="ta-cond">
          <Icon kind={m.today.icon} night={m.night} size={34} />
          <span>{m.today.label}</span>
          <span className="ta-pop">降水 {formatPop(m.today.precipProbability)}</span>
        </div>
        <CurrentLine forecast={forecast} />
        {bigSwitch && showSwitch && <ModeSwitch mode={mode} onChange={onModeChange} />}
        {m.tomorrow && (
          <div className="ta-tom">
            <span>
              明日 <b>{formatDay(m.tomorrow.date)}</b>
            </span>
            <Icon kind={m.tomorrow.icon} size={26} />
            <Pair max={m.tomorrow.max} min={m.tomorrow.min} mode={mode} className="ta-tp" />
            <span className="ta-pop">{formatPop(m.tomorrow.precipProbability)}</span>
          </div>
        )}
      </section>
      <section className="ta-card ta-hours">
        {m.hours.slice(0, 12).map((h) => (
          <div key={h.time} className="ta-h">
            <span className="ta-ht">{hourText(h)}</span>
            <Icon kind={h.icon} night={Number(h.time.slice(11, 13)) >= 18 || Number(h.time.slice(11, 13)) < 6} size={26} />
            <span>{Math.round(h.temperature)}</span>
            <span className="ta-hp">{formatPop(h.precipProbability)}</span>
          </div>
        ))}
      </section>
      <section className="ta-card">
        <h2 className="ta-h2">週間天気</h2>
        {m.days.slice(1).map((d) => (
          <div key={d.date} className="ta-row">
            <span className="ta-rd">{formatDay(d.date)}</span>
            <Icon kind={d.icon} size={30} />
            <Pair max={d.max} min={d.min} mode={mode} className="ta-rp" />
            <span className="ta-rq">{formatPop(d.precipProbability)}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
