import { useEffect, useMemo, useState } from 'react';
import { Home } from '../home/Home';
import { usePlaces } from './places';
import { PlaceSheet, SettingsSheet } from './Sheets';
import { useSettings, useResolvedTheme } from './settings';
import { UiContext } from './ui';
import { useForecast } from './useForecast';
import { syncWidgets } from './widgetBridge';
import './sheets.css';

export function App() {
  const [settings, update] = useSettings();
  const theme = useResolvedTheme(settings.theme);
  const places = usePlaces();
  const state = useForecast(places.current);
  const [sheet, setSheet] = useState<'places' | 'settings' | null>(null);
  const ui = useMemo(
    () => ({ openPlaces: () => setSheet('places'), openSettings: () => setSheet('settings') }),
    [],
  );

  const { mode, fractionUnit } = settings;
  const { name, latitude, longitude } = places.current;
  useEffect(() => {
    syncWidgets({ mode, fractionUnit, name, latitude, longitude });
  }, [mode, fractionUnit, name, latitude, longitude]);

  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle('u-frac', settings.fractionUnit);

  return (
    <UiContext.Provider value={ui}>
      {state.status === 'loading' && <p>読み込み中</p>}
      {state.status === 'error' && <p>取得できませんでした: {state.message}</p>}
      {state.status === 'ready' && (
        <Home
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
          onClose={() => setSheet(null)}
        />
      )}
    </UiContext.Provider>
  );
}
