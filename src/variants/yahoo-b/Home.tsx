import { Icon } from '../../components/Icon';
import { ModeToggle } from '../../components/ModeToggle';
import { Pair } from '../../components/Pair';
import { reduce, toDecimal } from '../../core/simplify';
import { formatDay, formatLongDay, formatPop } from '../../core/format';
import { buildModel } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** Yahoo-style: max / min as two boxed cells with colored top borders. */
export function YahooBHome({ place, forecast, mode, onModeChange }: HomeProps) {
  const m = buildModel(forecast);
  const r = reduce(m.today.max, m.today.min);
  return (
    <div className="v-yahoo yb">
      <div className="yb-head">
        <span>{place.name}</span>
        <ModeToggle mode={mode} onChange={onModeChange} />
      </div>
      <div className="yb-date">{formatLongDay(m.today.date)}</div>
      <div className="yb-row">
        <Icon kind={m.today.icon} night={m.night} size={52} />
        <span className="yb-label">{m.today.label}</span>
        <div className="yb-cells">
          {mode === 'fraction' ? (
            <>
              <div className="yb-cell yb-max">{r.num}</div>
              <div className="yb-cell yb-min">{r.den}</div>
            </>
          ) : (
            <div className="yb-cell yb-dec">{toDecimal(m.today.max, m.today.min).text}</div>
          )}
        </div>
      </div>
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
