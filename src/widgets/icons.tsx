// Dev-only page (icons.html): every weather the app can show, day and night.
import { createRoot } from 'react-dom/client';
import '../app/base.css';
import { Icon } from '../components/Icon';
import { describeWeather } from '../data/weatherCode';

const CODES = [0, 1, 2, 3, 45, 48, 51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 68, 71, 73, 75, 77, 80, 81, 82, 85, 86, 95, 96, 99];

function List() {
  return (
    <div style={{ padding: 16, fontSize: 14 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '48px 48px 40px 1fr', gap: '6px 12px', alignItems: 'center' }}>
        <b>昼</b><b>夜</b><b>code</b><b>表示名(アイコン種別)</b>
        {CODES.map((c) => {
          const e = describeWeather(c);
          return (
            <div key={c} style={{ display: 'contents' }}>
              <Icon kind={e.icon} size={44} />
              <Icon kind={e.icon} night size={44} />
              <span>{c}</span>
              <span>{e.label}({e.icon})</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

createRoot(document.getElementById('app')!).render(<List />);
