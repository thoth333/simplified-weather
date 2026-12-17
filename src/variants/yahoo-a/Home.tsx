import { Icon } from '../../components/Icon';
import { ModeToggle } from '../../components/ModeToggle';
import { Pair } from '../../components/Pair';
import { formatDay, formatLongDay, formatPop, hourOf } from '../../core/format';
import { buildModel } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** Yahoo-style: banded headings, table rows. */
export function YahooAHome({ place, forecast, mode, onModeChange }: HomeProps) {
  const m = buildModel(forecast);
  return (
    <div className="v-yahoo ya">
      <div className="ya-place">
        <span>{place.name}</span>
        <ModeToggle mode={mode} onChange={onModeChange} />
      </div>
      <div className="ya-band">{formatLongDay(m.today.date)}</div>
      <div className="ya-today">
        <Icon kind={m.today.icon} night={m.night} size={56} />
        <div className="ya-label">{m.today.label}</div>
        <Pair max={m.today.max} min={m.today.min} mode={mode} className="ya-pair" />
      </div>
      <table className="ya-table">
        <tbody>
          <tr>
            <th>時間</th>
            {m.hours.slice(0, 6).map((h) => (
              <td key={h.time}>{hourOf(h.time)}</td>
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
