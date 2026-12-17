import { CurrentLine } from '../../components/CurrentLine';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { Icon } from '../../components/Icon';
import { Pair } from '../../components/Pair';
import { formatDay, formatLongDay, formatPop } from '../../core/format';
import { buildModel, hourText } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** Yahoo-style: large centered pair, then banded tables. */
export function YahooAHome({ place, forecast, mode }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="v-yahoo ya">
      <div className="ya-place">
        <PlaceButton name={place.name} />
        <GearButton />
      </div>
      <div className="ya-hero">
        <div className="ya-date">{formatLongDay(m.today.date)}</div>
        <Pair max={m.today.max} min={m.today.min} mode={mode} className="ya-pair" />
        <div className="ya-cond">
          <Icon kind={m.today.icon} night={m.night} size={30} />
          <span>{m.today.label}</span>
        </div>
        <CurrentLine forecast={forecast} />
      </div>
      <table className="ya-table">
        <tbody>
          <tr>
            <th>時間</th>
            {m.hours.slice(0, 6).map((h) => (
              <td key={h.time}>{hourText(h)}</td>
            ))}
          </tr>
          <tr>
            <th>気温</th>
            {m.hours.slice(0, 6).map((h) => (
              <td key={h.time}>{Math.round(h.temperature)}℃</td>
            ))}
          </tr>
          <tr>
            <th>降水</th>
            {m.hours.slice(0, 6).map((h) => (
              <td key={h.time}>{formatPop(h.precipProbability)}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <div className="ya-band">週間天気</div>
      <table className="ya-week">
        <tbody>
          {m.days.map((d) => (
            <tr key={d.date}>
              <th>{formatDay(d.date)}</th>
              <td>
                <Icon kind={d.icon} size={28} />
              </td>
              <td className="ya-wl">{d.label}</td>
              <td className="ya-wp">
                <Pair max={d.max} min={d.min} mode={mode} />
              </td>
              <td className="ya-wq">{formatPop(d.precipProbability)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
