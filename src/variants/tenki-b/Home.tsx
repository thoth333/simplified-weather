import { Icon } from '../../components/Icon';
import { CurrentLine } from '../../components/CurrentLine';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { ModeSwitch } from '../../components/ModeSwitch';
import { Pair } from '../../components/Pair';
import { formatDay, formatLongDay, formatPop } from '../../core/format';
import { buildModel, hourText } from '../model';
import type { HomeProps } from '../types';
import '../tenki-a/style.css';
import '../yahoo-c/style.css';
import './style.css';

/** tenki.jp colors; one large hero card, everything else compact. */
export function TenkiBHome({ place, forecast, mode, onModeChange, rootClass = '', bigSwitch, showSwitch = true }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className={`v-tenki tb ${rootClass}`}>
      <div className="yc-top">
        <span className="yc-place"><PlaceButton name={place.name} /></span>
        <GearButton />
      </div>
      <section className="tb-hero">
        <div className="tb-date">{formatLongDay(m.today.date)}</div>
        <Pair max={m.today.max} min={m.today.min} mode={mode} className="tb-pair" />
        <div className="tb-cond">
          <Icon kind={m.today.icon} night={m.night} size={36} />
          <span>{m.today.label}</span>
          <span className="tb-pop">降水 {formatPop(m.today.precipProbability)}</span>
        </div>
        <CurrentLine forecast={forecast} className="tb-now" />
        {bigSwitch && showSwitch && <ModeSwitch mode={mode} onChange={onModeChange} />}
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
      <section className="tb-sec">
        {m.days.slice(1).map((d) => (
          <div key={d.date} className="tb-row">
            <span>{formatDay(d.date)}</span>
            <Icon kind={d.icon} size={28} />
            <Pair max={d.max} min={d.min} mode={mode} className="tb-rp" />
            <span className="tb-rq">{formatPop(d.precipProbability)}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
