import { useState } from 'react';
import { GearButton, PlaceButton } from '../../components/HeaderControls';
import { Pair } from '../../components/Pair';
import { Tile } from '../../components/Tile';
import { formatDay, formatPop, hourOf, parseDate } from '../../core/format';
import { buildModel, hourText } from '../model';
import type { HomeProps } from '../types';
import './style.css';

type Tab = 'today' | 'hours' | 'weeks';

/** Weathernews-style: blue app bar, current card, segmented tabs, table columns with tiles. */
export function WnAHome({ place, forecast, mode }: HomeProps) {
  const m = buildModel(forecast);
  const [tab, setTab] = useState<Tab>('weeks');
  const tabs: [Tab, string][] = [
    ['hours', '1時間ごと'],
    ['today', '今日明日'],
    ['weeks', '週間'],
  ];
  return (
    <div className="v-wn wa">
      <header className="wa-bar">
        <span><PlaceButton name={place.name} /></span>
        <GearButton />
      </header>
      <section className="wa-card wa-now">
        <div className="wa-now-t">今の天気</div>
        <div className="wa-now-v">
          <Tile kind={forecast.current.icon} night={m.night} size={30} />
          <span>{forecast.current.label}</span>
          <b>{forecast.current.temperature.toFixed(1)}</b>
          <small>℃</small>
          {forecast.current.station && <em className="wa-st">アメダス {forecast.current.station}</em>}
        </div>
      </section>
      <section className="wa-card">
        {tab === 'weeks' && (
          <table className="wa-table">
            <tbody>
              <tr>
                <th>日</th>
                {m.days.slice(0, 5).map((d) => (
                  <td key={d.date} className={`wa-w${parseDate(d.date).weekdayIndex}`}>
                    {parseDate(d.date).day}
                    <br />({parseDate(d.date).weekday})
                  </td>
                ))}
              </tr>
              <tr>
                <th>天気</th>
                {m.days.slice(0, 5).map((d) => (
                  <td key={d.date}>
                    <Tile kind={d.icon} size={50} />
                  </td>
                ))}
              </tr>
              <tr>
                <th>気温</th>
                {m.days.slice(0, 5).map((d) => (
                  <td key={d.date} className="wa-pair">
                    <Pair max={d.max} min={d.min} mode={mode} />
                  </td>
                ))}
              </tr>
              <tr>
                <th>降水</th>
                {m.days.slice(0, 5).map((d) => (
                  <td key={d.date} className="wa-pop">
                    {formatPop(d.precipProbability)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        )}
        {tab === 'today' && (
          <div className="wa-two">
            {[m.today, m.tomorrow].map((d, i) =>
              d ? (
                <div key={d.date}>
                  <div className="wa-day">{i === 0 ? '今日' : '明日'} {formatDay(d.date)}</div>
                  <Tile kind={d.icon} night={i === 0 && m.night} size={72} />
                  <Pair max={d.max} min={d.min} mode={mode} className="wa-big" />
                  <div className="wa-pop">降水 {formatPop(d.precipProbability)}</div>
                </div>
              ) : null,
            )}
          </div>
        )}
        {tab === 'hours' && (
          <table className="wa-table">
            <tbody>
              <tr>
                <th>時</th>
                {m.hours.slice(0, 5).map((h) => (
                  <td key={h.time}>{hourText(h)}</td>
                ))}
              </tr>
              <tr>
                <th>天気</th>
                {m.hours.slice(0, 5).map((h) => (
                  <td key={h.time}>
                    <Tile kind={h.icon} night={hourOf(h.time) >= 18 || hourOf(h.time) < 6} size={50} />
                  </td>
                ))}
              </tr>
              <tr>
                <th>気温</th>
                {m.hours.slice(0, 5).map((h) => (
                  <td key={h.time} className="wa-temp">
                    {Math.round(h.temperature)}℃
                  </td>
                ))}
              </tr>
              <tr>
                <th>降水</th>
                {m.hours.slice(0, 5).map((h) => (
                  <td key={h.time} className="wa-pop">
                    {formatPop(h.precipProbability)}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        )}
        <div className="wa-tabs">
          {tabs.map(([k, label]) => (
            <button key={k} aria-pressed={tab === k} onClick={() => setTab(k)}>
              {label}
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
