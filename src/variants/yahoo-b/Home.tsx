import { CurrentLine } from '../../components/CurrentLine';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { Icon } from '../../components/Icon';
import { Pair } from '../../components/Pair';
import { formatDay, formatLongDay, formatPop } from '../../core/format';
import { reduce, toDecimal } from '../../core/simplify';
import { buildModel } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** Yahoo-style: max / min as two large boxed cells, centered. */
export function YahooBHome({ place, forecast, mode }: HomeProps) {
  const m = buildModel(forecast);
  const r = reduce(m.today.max, m.today.min);
  return (
    <div className="v-yahoo yb">
      <div className="yb-head">
        <PlaceButton name={place.name} />
        <GearButton />
      </div>
      <div className="yb-hero">
        <div className="yb-hdate">{formatLongDay(m.today.date)}</div>
        <div className="yb-cells">
          {mode !== 'decimal' ? (
            <>
              <div className="yb-cell yb-max">{mode === 'normal' ? `${r.max}°` : r.num}</div>
              <div className="yb-cell yb-min">{mode === 'normal' ? `${r.min}°` : r.den}</div>
            </>
          ) : (
            <div className="yb-cell yb-dec">{toDecimal(m.today.max, m.today.min).text}</div>
          )}
        </div>
        <div className="yb-cond">
          <Icon kind={m.today.icon} night={m.night} size={30} />
          <span>{m.today.label}</span>
        </div>
        <CurrentLine forecast={forecast} />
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
