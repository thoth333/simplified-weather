import type { ReactNode } from 'react';
import { Icon } from '../components/Icon';
import { Pair } from '../components/Pair';
import { formatDay, formatLongDay, formatPop } from '../core/format';
import type { Mode } from '../core/simplify';
import { convertForecast, unitSymbol, type Unit } from '../core/unit';
import { upcomingHours } from '../core/hours';
import type { Forecast } from '../data/openMeteo';
import { usePlaces } from '../app/places';
import { useSettings } from '../app/settings';
import { useForecast } from '../app/useForecast';
import { ModeSwitch } from '../components/ModeSwitch';
import './widgets.css';

/** Mock-ups of the Android widgets at real dp sizes (design only; the real ones are native). */
export function Gallery() {
  const [settings, update] = useSettings();
  const places = usePlaces();
  const state = useForecast(places.current);
  document.documentElement.classList.toggle('u-frac', settings.fractionUnit);
  if (state.status !== 'ready') return <p>読み込み中</p>;
  const unit = settings.unit;
  const sym = unitSymbol(unit);
  const f = convertForecast(state.forecast, unit);
  const mode = settings.mode;
  const place = places.current.name;
  const today = f.daily[0]!;
  const hours = upcomingHours(f, 12);
  const now = f.current.temperature.toFixed(1);
  const night = !f.current.isDay;
  const P = (d: typeof today, cls = '') => <Pair max={d.max} min={d.min} mode={mode} unit={unit} className={cls} />;

  const items: { id: string; title: string; w: number; h: number; body: ReactNode }[] = [
    {
      id: 'S1', title: '小 2×2 案S1(数字中心)', w: 160, h: 160,
      body: (
        <div className="wg s1">
          <div className="wg-sub">{place}</div>
          {P(today, 'wg-pair')}
          <div className="wg-sub">{now}{sym}</div>
        </div>
      ),
    },
    {
      id: 'S2', title: '小 2×2 案S2(天気つき)', w: 160, h: 160,
      body: (
        <div className="wg s2">
          <div className="wg-row"><span className="wg-sub">{place}</span><Icon kind={f.current.icon} night={night} size={26} /></div>
          {P(today, 'wg-pair')}
          <div className="wg-sub">{now}{sym}・{formatPop(hours[0]?.precipProbability ?? null)}</div>
        </div>
      ),
    },
    {
      id: 'W2', title: '横長 4×2 案W2(時間別つき)', w: 340, h: 160,
      body: (
        <div className="wg w2">
          <div className="wg-row">
            <div>
              <div className="wg-sub">{place} {formatLongDay(today.date, settings.dateMode, settings.showWeekday)}</div>
              {P(today, 'wg-pair')}
            </div>
            <div className="wg-right">
              <Icon kind={f.current.icon} night={night} size={34} />
              <div className="wg-sub">{now}{sym}</div>
            </div>
          </div>
          <Hours f={f} n={6} />
        </div>
      ),
    },
    {
      id: 'L1', title: '大 4×4 案L1(今日+時間+3日)', w: 340, h: 340,
      body: (
        <div className="wg l1">
          <div className="wg-sub">{place} {formatLongDay(today.date, settings.dateMode, settings.showWeekday)}</div>
          {P(today, 'wg-pair')}
          <div className="wg-center">
            <Icon kind={f.current.icon} night={night} size={30} />
            <b>{f.current.label}</b>
            <span className="wg-pop">{formatPop(hours[0]?.precipProbability ?? null)}</span>
          </div>
          <div className="wg-sub wg-c">{now}{sym}</div>
          <Hours f={f} n={6} />
          <Days f={f} from={1} n={3} mode={mode} dateMode={settings.dateMode} weekday={settings.showWeekday} unit={unit} />
        </div>
      ),
    },
    {
      id: 'L2', title: '大 4×4 案L2(上は小さく、週間7日)', w: 340, h: 340,
      body: (
        <div className="wg l2">
          <div className="wg-row">
            <div>
              <div className="wg-sub">{place} {formatLongDay(today.date, settings.dateMode, settings.showWeekday)}</div>
              {P(today, 'wg-pair')}
            </div>
            <div className="wg-right">
              <Icon kind={f.current.icon} night={night} size={36} />
              <div className="wg-sub">{now}{sym}</div>
            </div>
          </div>
          <Days f={f} from={1} n={6} mode={mode} dateMode={settings.dateMode} weekday={settings.showWeekday} unit={unit} />
        </div>
      ),
    },
  ];

  return (
    <div className="wg-page">
      <h1>ウィジェット見本(実寸 dp)</h1>
      <p className="wg-note">背景は壁紙の想定。本物は Android の部品で描くため、見た目は多少変わります。</p>
      <ModeSwitch mode={mode} onChange={(m) => update({ mode: m })} />
      {items.map((it) => (
        <section key={it.id}>
          <h2>{it.title}</h2>
          <div className="wg-wall"><div className="wg-box" style={{ width: it.w, height: it.h }}>{it.body}</div></div>
        </section>
      ))}
    </div>
  );
}

function Hours({ f, n }: { f: Forecast; n: number }) {
  const hs = upcomingHours(f, n);
  return (
    <div className="wg-hours">
      {hs.map((h, i) => {
        const hr = Number(h.time.slice(11, 13));
        return (
          <div key={h.time}>
            <span className="wg-sub">{hr}</span>
            <Icon kind={h.icon} night={hr >= 18 || hr < 6} size={20} />
            <span>{Math.round(i === 0 ? f.current.temperature : h.temperature)}</span>
          </div>
        );
      })}
    </div>
  );
}

function Days({ f, from, n, mode, dateMode, weekday, unit }: { f: Forecast; from: number; n: number; mode: Mode; dateMode: Mode; weekday: boolean; unit: Unit }) {
  return (
    <div className="wg-days">
      {f.daily.slice(from, from + n).map((d) => (
        <div key={d.date}>
          <span>{formatDay(d.date, dateMode, weekday)}</span>
          <Icon kind={d.icon} size={22} />
          <Pair max={d.max} min={d.min} mode={mode} unit={unit} className="wg-dp" />
          <span className="wg-pop">{formatPop(d.precipProbability)}</span>
        </div>
      ))}
    </div>
  );
}
