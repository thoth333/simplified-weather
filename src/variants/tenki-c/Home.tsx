import { Icon } from '../../components/Icon';
import { CurrentLine } from '../../components/CurrentLine';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { Pair } from '../../components/Pair';
import { formatDay, formatPop, hourOf } from '../../core/format';
import { buildModel, hourText } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** tenki.jp colors, flat: no cards, thick gray separators, header is thin. */
export function TenkiCHome({ place, forecast, mode }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="v-tenki tc">
      <header className="tc-head">
        <span><PlaceButton name={place.name} /></span>
        <GearButton />
      </header>
      <div className="tc-today">
        <Icon kind={m.today.icon} night={m.night} size={64} />
        <div>
          <div className="tc-label">{m.today.label}</div>
          <Pair max={m.today.max} min={m.today.min} mode={mode} className="tc-pair" />
          <CurrentLine forecast={forecast} />
        </div>
      </div>
      <div className="tc-bar" />
      <table className="tc-hours">
        <tbody>
          <tr>
            {m.hours.slice(0, 7).map((h) => (
              <td key={h.time}>{hourText(h)}</td>
            ))}
          </tr>
          <tr>
            {m.hours.slice(0, 7).map((h) => (
              <td key={h.time}>{Math.round(h.temperature)}</td>
            ))}
          </tr>
          <tr className="tc-pr">
            {m.hours.slice(0, 7).map((h) => (
              <td key={h.time}>{formatPop(h.precipProbability)}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <div className="tc-bar" />
      {m.days.slice(1).map((d) => (
        <div key={d.date} className="tc-row">
          <span>{formatDay(d.date)}</span>
          <Icon kind={d.icon} size={26} />
          <Pair max={d.max} min={d.min} mode={mode} className="tc-rp" />
          <span className="tc-rq">{formatPop(d.precipProbability)}</span>
        </div>
      ))}
    </div>
  );
}
