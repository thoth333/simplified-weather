import { CurrentLine } from '../../components/CurrentLine';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { Icon } from '../../components/Icon';
import { Pair } from '../../components/Pair';
import { formatDay, formatPop } from '../../core/format';
import { buildModel } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** iOS city-list style: a large centered card for today, then a card per day. */
export function IosBHome({ place, forecast, mode }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="v-ios ib">
      <div className="ib-title">
        <span>天気</span>
        <GearButton />
      </div>
      <div className="ib-card ib-main">
        <div className="ib-place">
          <PlaceButton name={place.name} />
        </div>
        <Pair max={m.today.max} min={m.today.min} mode={mode} className="ib-big" />
        <div className="ib-label">
          <Icon kind={m.today.icon} night={m.night} size={22} /> {m.today.label}
        </div>
        <CurrentLine forecast={forecast} />
      </div>
      {m.days.slice(1).map((d) => (
        <div key={d.date} className="ib-card">
          <div>
            <div className="ib-place2">{formatDay(d.date)}</div>
            <div className="ib-label">
              <Icon kind={d.icon} size={20} /> {d.label}
            </div>
          </div>
          <div className="ib-right">
            <Pair max={d.max} min={d.min} mode={mode} className="ib-p" />
            <small>{formatPop(d.precipProbability)}</small>
          </div>
        </div>
      ))}
    </div>
  );
}
