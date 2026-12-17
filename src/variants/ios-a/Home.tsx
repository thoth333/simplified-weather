import { Icon } from '../../components/Icon';
import { CurrentLine } from '../../components/CurrentLine';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { Pair } from '../../components/Pair';
import { formatPop, hourOf, parseDate } from '../../core/format';
import { buildModel, hourText } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** iOS Weather-style: large light numerals on a flat sky color, translucent cards. */
export function IosAHome({ place, forecast, mode }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="v-ios ia">
      <div className="ia-top">
        <GearButton />
      </div>
      <div className="ia-hero">
        <div className="ia-place"><PlaceButton name={place.name} /></div>
        <Pair max={m.today.max} min={m.today.min} mode={mode} className="ia-pair" />
        <div className="ia-label">{m.today.label}</div>
        <CurrentLine forecast={forecast} className="ia-now" />
      </div>
      <section className="ia-card">
        <div className="ia-cap">時間別予報</div>
        <div className="ia-hours">
          {m.hours.slice(0, 12).map((h) => (
            <div key={h.time}>
              <span>{hourText(h, '時')}</span>
              <Icon kind={h.icon} night={hourOf(h.time) >= 18 || hourOf(h.time) < 6} size={26} />
              <b>{Math.round(h.temperature)}°</b>
            </div>
          ))}
        </div>
      </section>
      <section className="ia-card">
        <div className="ia-cap">週間天気予報</div>
        {m.days.map((d, i) => (
          <div key={d.date} className="ia-row">
            <span className="ia-d">{i === 0 ? '今日' : parseDate(d.date).weekday}</span>
            <span className="ia-ic">
              <Icon kind={d.icon} size={26} />
              <small>{d.precipProbability != null && d.precipProbability >= 30 ? formatPop(d.precipProbability) : ''}</small>
            </span>
            <Pair max={d.max} min={d.min} mode={mode} className="ia-p" />
          </div>
        ))}
      </section>
    </div>
  );
}
