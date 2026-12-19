import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ModeToggle } from '../components/ModeToggle';
import type { Mode } from '../core/simplify';
import type { Unit } from '../core/unit';
import { findPlaces } from '../data/gsi';
import {
  notificationsAllowed,
  openNotificationSettings,
  requestNotifications,
  testNotification,
  type NotifyConfig,
  type TestResult,
} from './notify';
import type { Place } from '../data/openMeteo';

function Sheet({ title, onClose, full = false, children }: { title: string; onClose: () => void; full?: boolean; children: ReactNode }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className={`sheet ${full ? 'sheet-full' : ''}`} role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <div className="sheet-head">
          <span>{title}</span>
          <button type="button" onClick={onClose}>
            閉じる
          </button>
        </div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

interface PlaceSheetProps {
  current: Place;
  saved: Place[];
  onSelect: (p: Place) => void;
  onSelectHere: () => Promise<void>;
  onRemove: (p: Place) => void;
  onClose: () => void;
}

export function PlaceSheet({ current, saved, onSelect, onSelectHere, onRemove, onClose }: PlaceSheetProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [message, setMessage] = useState('');
  const seq = useRef(0);

  useEffect(() => {
    const q = query.trim();
    if (!q) {
      setResults([]);
      setMessage('');
      return;
    }
    const id = ++seq.current;
    const t = setTimeout(() => {
      findPlaces(q)
        .then((r) => {
          if (id !== seq.current) return;
          setResults(r);
          setMessage(r.length ? '' : '見つかりませんでした');
        })
        .catch(() => id === seq.current && setMessage('検索できませんでした'));
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  const choose = (p: Place) => {
    onSelect(p);
    onClose();
  };

  const useHere = () => {
    setMessage('現在地を取得しています');
    onSelectHere().then(onClose, (e: unknown) =>
      setMessage(
        e === 'denied'
          ? '位置情報が許可されていません。端末の設定から許可できます'
          : '現在地を取得できませんでした',
      ),
    );
  };

  return (
    <Sheet title="地点" onClose={onClose} full>
      <input
        className="sheet-input"
        type="search"
        placeholder="市区町村名・地名"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <button type="button" className={`sheet-here ${current.gps ? 'is-on' : ''}`} onClick={useHere}>
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="12" cy="12" r="6" fill="none" stroke="currentColor" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="2" fill="currentColor" />
          <path d="M12 2v4M12 18v4M2 12h4M18 12h4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
        <span>現在地を使う</span>
        {current.gps && <small>表示中</small>}
      </button>
      {message && <p className="sheet-msg">{message}</p>}
      {results.length > 0 && (
        <ul className="sheet-list">
          {results.map((p, i) => (
            <li key={`${p.latitude},${p.longitude},${i}`}>
              <button type="button" className="sheet-row" onClick={() => choose(p)}>
                <span>{p.name}</span>
                <small>{p.area}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
      {!query.trim() && (
        <>
          <div className="sheet-cap">履歴</div>
          <ul className="sheet-list">
            {saved.map((p) => (
              <li key={`${p.latitude},${p.longitude}`} className="sheet-saved">
                <button type="button" className="sheet-row" onClick={() => choose(p)}>
                  <span>
                    {p.name}
                    {!current.gps && p.latitude === current.latitude && p.longitude === current.longitude ? '(表示中)' : ''}
                  </span>
                  <small>{p.area}</small>
                </button>
                <button type="button" className="sheet-del" aria-label={`${p.name}を履歴から削除`} onClick={() => onRemove(p)}>
                  <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                    <path d="M3 3l10 10M13 3L3 13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                  </svg>
                </button>
              </li>
            ))}
          </ul>
          {saved.length === 0 && <p className="sheet-msg">選んだ地点が、ここに最大 10 件まで残ります</p>}
        </>
      )}
    </Sheet>
  );
}

interface SettingsSheetProps {
  mode: Mode;
  onModeChange: (m: Mode) => void;
  dateMode: Mode;
  onDateModeChange: (m: Mode) => void;
  showWeekday: boolean;
  onShowWeekdayChange: (v: boolean) => void;
  unit: Unit;
  onUnitChange: (u: Unit) => void;
  notify: NotifyConfig;
  onNotifyChange: (patch: Partial<NotifyConfig>) => void;
  showSwitch: boolean;
  onShowSwitchChange: (v: boolean) => void;
  fractionUnit: boolean;
  onFractionUnitChange: (v: boolean) => void;
  placeName: string;
  onOpenPlaces: () => void;
  onClose: () => void;
}

function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} className="sheet-switch" onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

/** 通知: on / off (the OS permission is asked for when switching on), time, and how the numbers are written. */
function NotifyGroup({ notify, onChange }: { notify: NotifyConfig; onChange: (patch: Partial<NotifyConfig>) => void }) {
  const [denied, setDenied] = useState(false);
  const [test, setTest] = useState<TestResult | 'idle'>('idle');
  // the user may have switched notifications off in the device settings in the meantime
  useEffect(() => {
    if (notify.enabled) notificationsAllowed().then((ok) => setDenied(!ok));
  }, [notify.enabled]);
  const toggle = async (on: boolean) => {
    if (!on) {
      setDenied(false);
      onChange({ enabled: false });
      return;
    }
    const ok = await requestNotifications();
    setDenied(!ok);
    onChange({ enabled: ok });
  };
  const run = () =>
    testNotification().then((r) => {
      setTest(r);
      if (r === 'sent') setTimeout(() => setTest('idle'), 4000);
    });
  return (
    <Group title="通知">
      <div className="sheet-field">
        <span>毎日の天気を通知する</span>
        <Switch checked={notify.enabled} onChange={toggle} label="毎日の天気を通知する" />
      </div>
      {denied && (
        <>
          <p className="sheet-msg">通知が許可されていません。端末の設定で許可してください。</p>
          <button type="button" className="sheet-test" onClick={openNotificationSettings}>
            端末の通知設定を開く
          </button>
        </>
      )}
      {notify.enabled && !denied && (
        <>
          <div className="sheet-field">
            <span>通知する時刻</span>
            <input
              type="time"
              className="sheet-time"
              value={notify.time}
              onChange={(e) => e.target.value && onChange({ time: e.target.value })}
            />
          </div>
          <div className="sheet-field">
            <span>気温の表示</span>
            <ModeToggle mode={notify.mode} onChange={(mode) => onChange({ mode })} className="sheet-toggle" />
          </div>
          <div className="sheet-field">
            <span>日付の表示</span>
            <ModeToggle mode={notify.dateMode} onChange={(dateMode) => onChange({ dateMode })} className="sheet-toggle" />
          </div>
          <div className="sheet-field">
            <span>日付に曜日を付ける</span>
            <Switch checked={notify.weekday} onChange={(weekday) => onChange({ weekday })} label="通知の日付に曜日を付ける" />
          </div>
          <p className="sheet-note">通知する時刻が16時より前なら今日、16時以降なら明日の予報を知らせます。</p>
        </>
      )}
      {/* temporary: sends the notification in a few seconds so its look can be checked */}
      <button type="button" className="sheet-test" onClick={run}>
        2秒後に通知を試す
      </button>
      {test === 'sent' && <p className="sheet-msg">通知を送ります。ホームに戻るか、通知を引き下げて確認してください。</p>}
      {test === 'denied' && <p className="sheet-msg">通知が許可されていません。端末の設定から許可できます。</p>}
      {test === 'unavailable' && <p className="sheet-msg">この環境では通知を送れません。</p>}
    </Group>
  );
}

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="sheet-group">
      <h3 className="sheet-cap">{title}</h3>
      {children}
    </section>
  );
}

export function SettingsSheet({
  mode, onModeChange, dateMode, onDateModeChange, showWeekday, onShowWeekdayChange, unit, onUnitChange, notify, onNotifyChange, showSwitch, onShowSwitchChange,
  fractionUnit, onFractionUnitChange, placeName, onOpenPlaces, onClose,
}: SettingsSheetProps) {
  return (
    <Sheet title="設定" onClose={onClose}>
      <Group title="表示">
        <div className="sheet-field">
          <span>気温の表示</span>
          <ModeToggle mode={mode} onChange={onModeChange} className="sheet-toggle" />
        </div>
        <div className="sheet-field">
          <span>日付の表示</span>
          <ModeToggle mode={dateMode} onChange={onDateModeChange} className="sheet-toggle" />
        </div>
        <div className="sheet-field">
          <span>日付に曜日を付ける</span>
          <Switch checked={showWeekday} onChange={onShowWeekdayChange} label="日付に曜日を付ける" />
        </div>
        <div className="sheet-field">
          <span>温度の単位</span>
          <div className="mode-toggle sheet-toggle" role="group" aria-label="温度の単位">
            <button type="button" aria-pressed={unit === 'C'} onClick={() => onUnitChange('C')}>℃</button>
            <button type="button" aria-pressed={unit === 'F'} onClick={() => onUnitChange('F')}>°F</button>
          </div>
        </div>
        <div className="sheet-field">
          <span>約分のときも単位を付ける</span>
          <Switch checked={fractionUnit} onChange={onFractionUnitChange} label="約分のときも単位を付ける" />
        </div>
        <div className="sheet-field">
          <span>画面中央の切替ボタン</span>
          <Switch checked={showSwitch} onChange={onShowSwitchChange} label="画面中央の切替ボタン" />
        </div>
      </Group>

      <Group title="外観">
        {/* placeholder: not wired up yet (dark mode comes after the settings are settled) */}
        <div className="sheet-field">
          <span>テーマ</span>
          <div className="mode-toggle sheet-toggle sheet-disabled" role="group" aria-label="テーマ">
            <button type="button" disabled>システム</button>
            <button type="button" aria-pressed="true" disabled>ライト</button>
            <button type="button" disabled>ダーク</button>
          </div>
        </div>
        <p className="sheet-note">ダークモードは準備中です。</p>
      </Group>

      <NotifyGroup notify={notify} onChange={onNotifyChange} />

      <Group title="地点">
        <button type="button" className="sheet-row" onClick={onOpenPlaces}>
          <span>地点の選択・履歴</span>
          <small>{placeName}</small>
        </button>
      </Group>

      <p className="sheet-credit">
        出典: Open-Meteo(CC BY 4.0)・気象庁
      </p>
    </Sheet>
  );
}
