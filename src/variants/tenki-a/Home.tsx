import { Icon } from '../../components/Icon';
import { ModeToggle } from '../../components/ModeToggle';
import { Pair } from '../../components/Pair';
import { formatDay, formatPop, hourOf } from '../../core/format';
import { buildModel } from '../model';
import type { HomeProps } from '../types';
import './style.css';

/** tenki.jp-style: blue header, white cards on gray, today/tomorrow side by side. */
export function TenkiAHome({ place, forecast, mode, onModeChange }: HomeProps) {
  const m = buildModel(forecast);
  const cols = [
    { label: '今日', d: m.today, night: m.night },
    ...(m.tomorrow ? [{ label: '明日', d: m.tomorrow, night: false }] : []),
  ];
  return (
    <div className="v-tenki ta">
      <header className="ta-head">
        <span className="ta-pill">{place.name}</span>
        <ModeToggle mode={mode} onChange={onModeChange} />
      </header>
      <section className="ta-card ta-two">
        {cols.map(({ label, d, night }) => (
          <div key={label} className="ta-col">
            <div className="ta-lab">
              {label} <b>{formatDay(d.date)}</b>
            </div>
            <Icon kind={d.icon} night={night} size={52} />
            <div className="ta-cond">{d.label}</div>
            <Pair max={d.max} min={d.min} mode={mode} className="ta-pair" />
            <div className="ta-pop">{formatPop(d.precipProbability)}</div>
          </div>
        ))}
      </section>
      <section className="ta-card ta-hours">
        {m.hours.slice(0, 12).map((h) => (
          <div key={h.time} className="ta-h">
            <span className="ta-ht">{hourOf(h.time)}</span>
            <Icon kind={h.icon} night={hourOf(h.time) >= 18 || hourOf(h.time) < 6} size={26} />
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
