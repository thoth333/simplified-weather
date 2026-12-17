import { useEffect, useRef, useState, type ReactNode } from 'react';
import { ModeToggle } from '../components/ModeToggle';
import type { Mode } from '../core/simplify';
import { searchPlaces, type Place } from '../data/openMeteo';
import { variants } from '../variants/registry';

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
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
  onRemove: (p: Place) => void;
  onClose: () => void;
}

export function PlaceSheet({ current, saved, onSelect, onRemove, onClose }: PlaceSheetProps) {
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
      searchPlaces(q)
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
    if (!navigator.geolocation) return setMessage('現在地を取得できません');
    setMessage('現在地を取得しています');
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        choose({ name: '現在地', area: '', latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      () => setMessage('現在地を取得できませんでした'),
      { timeout: 10000, maximumAge: 300000 },
    );
  };

  return (
    <Sheet title="地点" onClose={onClose}>
      <input
        className="sheet-input"
        type="search"
        placeholder="市区町村名・地名"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        autoFocus
      />
      <button type="button" className="sheet-row sheet-action" onClick={useHere}>
        現在地を使う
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
          <div className="sheet-cap">保存した地点</div>
          <ul className="sheet-list">
            {saved.map((p) => (
              <li key={`${p.latitude},${p.longitude}`} className="sheet-saved">
                <button type="button" className="sheet-row" onClick={() => choose(p)}>
                  <span>
                    {p.name}
                    {p.latitude === current.latitude && p.longitude === current.longitude ? '(表示中)' : ''}
                  </span>
                  <small>{p.area}</small>
                </button>
                {saved.length > 1 && (
                  <button type="button" className="sheet-del" onClick={() => onRemove(p)}>
                    削除
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  );
}

interface SettingsSheetProps {
  mode: Mode;
  onModeChange: (m: Mode) => void;
  showSwitch: boolean;
  onShowSwitchChange: (v: boolean) => void;
  fractionUnit: boolean;
  onFractionUnitChange: (v: boolean) => void;
  variant: string;
  onVariantChange: (id: string) => void;
  onClose: () => void;
}

export function SettingsSheet({ mode, onModeChange, showSwitch, onShowSwitchChange, fractionUnit, onFractionUnitChange, variant, onVariantChange, onClose }: SettingsSheetProps) {
  return (
    <Sheet title="設定" onClose={onClose}>
      <div className="sheet-field">
        <span>気温の表示</span>
        <ModeToggle mode={mode} onChange={onModeChange} className="sheet-toggle" />
      </div>
      <p className="sheet-note">約分: 最高 / 最低 を約分して表示します(例 9 / 6 は 3 / 2)。小数: 最高 ÷ 最低 を小数で表示します(例 1.5)。通常: 約分せずに最高 / 最低をそのまま表示します(例 9℃ / 6℃)。</p>
      <label className="sheet-field">
        <span>画面中央の切替ボタン(対応する案のみ)</span>
        <input type="checkbox" checked={showSwitch} onChange={(e) => onShowSwitchChange(e.target.checked)} />
      </label>
      <label className="sheet-field">
        <span>約分のときも ℃ を付ける</span>
        <input type="checkbox" checked={fractionUnit} onChange={(e) => onFractionUnitChange(e.target.checked)} />
      </label>
      <div className="sheet-field">
        <span>デザイン案(仮)</span>
      </div>
      <div className="variant-pick">
        {variants.map((v) => (
          <button key={v.id} type="button" aria-pressed={v.id === variant} onClick={() => onVariantChange(v.id)}>
            {v.name}
          </button>
        ))}
      </div>
    </Sheet>
  );
}
