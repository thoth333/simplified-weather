import { useMemo, useState } from 'react';
import { variants } from '../variants/registry';
import { usePlaces } from './places';
import { PlaceSheet, SettingsSheet } from './Sheets';
import { useSettings, useResolvedTheme } from './settings';
import { UiContext } from './ui';
import { useForecast } from './useForecast';
import './sheets.css';

export function App() {
  const [settings, update] = useSettings();
  const devParams = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  const devTheme = devParams?.get('theme');
  const resolved = useResolvedTheme(settings.theme);
  const theme = devTheme === 'dark' || devTheme === 'light' ? devTheme : resolved;
  const places = usePlaces();
  const state = useForecast(places.current);
  const [sheet, setSheet] = useState<'places' | 'settings' | null>(null);
  const variantId = devParams?.get('v') ?? settings.variant;
  const variant = variants.find((v) => v.id === variantId) ?? variants[0]!;
  const ui = useMemo(
    () => ({ openPlaces: () => setSheet('places'), openSettings: () => setSheet('settings') }),
    [],
  );
  const gallery = devParams?.get('gallery');

  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('u-frac', settings.fractionUnit);

  return (
    <UiContext.Provider value={ui}>
      {import.meta.env.DEV && (
        <div className="dev-switcher">
          {variants.map((v) => (
            <button key={v.id} disabled={v.id === variant.id} onClick={() => update({ variant: v.id })}>
              {v.name}
            </button>
          ))}
        </div>
      )}
      {state.status === 'loading' && <p>読み込み中</p>}
      {state.status === 'error' && <p>取得できませんでした: {state.message}</p>}
      {state.status === 'ready' && gallery && (
        <div className="dev-gallery">
          {variants
            .filter((v) => v.id !== 'baseline' && (gallery === '1' || v.id.startsWith(gallery)))
            .map((v) => (
              <div key={v.id} className="dev-frame">
                <v.Home place={places.current} forecast={state.forecast} mode={settings.mode} onModeChange={(mode) => update({ mode })} showSwitch={settings.showSwitch} />
              </div>
            ))}
        </div>
      )}
      {state.status === 'ready' && !gallery && (
        <variant.Home
          place={places.current}
          forecast={state.forecast}
          mode={settings.mode}
          onModeChange={(mode) => update({ mode })}
          showSwitch={settings.showSwitch}
        />
      )}
      {sheet === 'places' && (
        <PlaceSheet
          current={places.current}
          saved={places.saved}
          onSelect={places.select}
          onRemove={places.remove}
          onClose={() => setSheet(null)}
        />
      )}
      {sheet === 'settings' && (
        <SettingsSheet
          mode={settings.mode}
          onModeChange={(mode) => update({ mode })}
          showSwitch={settings.showSwitch}
          onShowSwitchChange={(showSwitch) => update({ showSwitch })}
          fractionUnit={settings.fractionUnit}
          onFractionUnitChange={(fractionUnit) => update({ fractionUnit })}
          variant={variant.id}
          onVariantChange={(v) => update({ variant: v })}
          onClose={() => setSheet(null)} />
      )}
    </UiContext.Provider>
  );
}
