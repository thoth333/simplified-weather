import { Icon } from '../../components/Icon';
import { ModeToggle } from '../../components/ModeToggle';
import { Pair } from '../../components/Pair';
import { formatDay, formatPop } from '../../core/format';
import { buildModel } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** iOS city-list style: every day is a rounded card with the pair on the right. */
export function IosBHome({ place, forecast, mode, onModeChange }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="v-ios ib">
      <div className="ib-title">
        <span>天気</span>
        <ModeToggle mode={mode} onChange={onModeChange} />
      </div>
      <div className="ib-card ib-main">
        <div>
          <div className="ib-place">{place.name}</div>
          <div className="ib-sub">現在地</div>
          <div className="ib-label">{m.today.label}</div>
        </div>
        <Pair max={m.today.max} min={m.today.min} mode={mode} className="ib-big" />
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
