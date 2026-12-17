import { useState } from 'react';
import type { Place } from '../data/openMeteo';
import { variants } from '../variants/registry';
import { useSettings, useResolvedTheme } from './settings';
import { useForecast } from './useForecast';

// Placeholder until GPS / place search is built.
const DEFAULT_PLACE: Place = { name: '東京', area: '東京都', latitude: 35.6895, longitude: 139.6917 };

export function App() {
  const [settings, update] = useSettings();
  const devTheme = import.meta.env.DEV ? new URLSearchParams(location.search).get('theme') : null;
  const resolved = useResolvedTheme(settings.theme);
  const theme = devTheme === 'dark' || devTheme === 'light' ? devTheme : resolved;
  const devParams = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  const [variantId, setVariantId] = useState(devParams?.get('v') ?? variants[0]!.id);
  const state = useForecast(DEFAULT_PLACE);
  const variant = variants.find((v) => v.id === variantId) ?? variants[0]!;

  document.documentElement.dataset.theme = theme;

  return (
    <>
      {import.meta.env.DEV && (
        <div className="dev-switcher">
          {variants.map((v) => (
            <button key={v.id} disabled={v.id === variant.id} onClick={() => setVariantId(v.id)}>
              {v.name}
            </button>
          ))}
        </div>
      )}
      {state.status === 'loading' && <p>読み込み中</p>}
      {state.status === 'error' && <p>取得できませんでした: {state.message}</p>}
      {state.status === 'ready' && devParams?.get('gallery') && (
        <div className="dev-gallery">
          {variants.filter((v) => v.id !== 'baseline' && (devParams?.get('gallery') === '1' || v.id.startsWith(devParams?.get('gallery') ?? ''))).map((v) => (
            <div key={v.id} className="dev-frame">
              <v.Home place={DEFAULT_PLACE} forecast={state.forecast} mode={settings.mode} onModeChange={(mode) => update({ mode })} />
            </div>
          ))}
        </div>
      )}
      {state.status === 'ready' && !devParams?.get('gallery') && (
        <variant.Home
          place={DEFAULT_PLACE}
          forecast={state.forecast}
          mode={settings.mode}
          onModeChange={(mode) => update({ mode })}
        />
      )}
    </>
  );
}
