import { useCallback, useEffect, useMemo, useState } from 'react';
import { Home } from '../home/Home';
import { Waiting } from '../home/Waiting';
import { usePlaces } from './places';
import { PlaceSheet, SettingsSheet } from './Sheets';
import { useSettings, useResolvedTheme } from './settings';
import { UiContext } from './ui';
import { convertForecast } from '../core/unit';
import { useForecast } from './useForecast';
import { syncWidgets } from './widgetBridge';
import { configureNotifications } from './notify';
import { setNativeTheme } from './appearance';
import './sheets.css';

export function App() {
  const [settings, update] = useSettings();
  const theme = useResolvedTheme(settings.theme);
  const places = usePlaces();
  const [attempt, setAttempt] = useState(0);
  const state = useForecast(places.current, attempt);
  const [sheet, setSheet] = useState<'places' | 'settings' | null>(null);

  // The sheets are history entries, so the system back gesture closes the sheet instead of the app.
  const openSheet = useCallback((s: 'places' | 'settings') => {
    if (history.state?.sheet) history.replaceState({ sheet: s }, ''); // settings -> places: stay one level deep
    else history.pushState({ sheet: s }, '');
    setSheet(s);
  }, []);
  const closeSheet = useCallback(() => {
    if (history.state?.sheet) history.back(); // popstate below clears the sheet
    else setSheet(null);
  }, []);
  useEffect(() => {
    const onPop = () => setSheet(history.state?.sheet ?? null);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  // the page behind an open sheet must not scroll
  useEffect(() => {
    document.documentElement.classList.toggle('sheet-open', sheet !== null);
  }, [sheet]);
  const shown = useMemo(() => (state.status === 'ready' ? convertForecast(state.forecast, settings.unit) : null), [state, settings.unit]);
  useEffect(() => {
    configureNotifications(settings.notify);
  }, [settings.notify]);
  const ui = useMemo(
    () => ({ openPlaces: () => openSheet('places'), openSettings: () => openSheet('settings') }),
    [openSheet],
  );

  const { mode, dateMode, showWeekday, unit, fractionUnit } = settings;
  const { name, latitude, longitude } = places.current;
  // for the widgets: they pick a place per widget from this list
  const favorites = useMemo(
    () => places.saved.map(({ name, latitude, longitude }) => ({ name, latitude, longitude })),
    [places.saved],
  );
  useEffect(() => {
    // while 現在地 is shown, its position is also the position widgets set to 現在地 use
    const here = places.current.gps ? { hereLatitude: latitude, hereLongitude: longitude } : {};
    syncWidgets({ mode, dateMode, showWeekday, unit, fractionUnit, name, latitude, longitude, favorites, ...here });
  }, [mode, dateMode, showWeekday, unit, fractionUnit, name, latitude, longitude, favorites, places.current.gps]);

  document.documentElement.dataset.theme = theme;
  useEffect(() => {
    setNativeTheme(theme === 'dark');
  }, [theme]);
  document.documentElement.classList.toggle('u-frac', settings.fractionUnit);

  return (
    <UiContext.Provider value={ui}>
      {state.status === 'loading' && <Waiting placeName={places.current.name} />}
      {state.status === 'error' && (
        <Waiting placeName={places.current.name} error={{ message: state.message, onRetry: () => setAttempt((n) => n + 1) }} />
      )}
      {state.status === 'ready' && shown && (
        <Home
          place={places.current}
          forecast={shown}
          mode={settings.mode}
          dateMode={settings.dateMode}
          showWeekday={settings.showWeekday}
          unit={unit}
          onModeChange={(mode) => update({ mode })}
          showSwitch={settings.showSwitch}
        />
      )}
      {sheet === 'places' && (
        <PlaceSheet
          current={places.current}
          saved={places.saved}
          onSelect={places.select}
          onSelectHere={places.selectHere}
          onRemove={places.remove}
          onClose={closeSheet}
        />
      )}
      {sheet === 'settings' && (
        <SettingsSheet
          mode={settings.mode}
          onModeChange={(mode) => update({ mode })}
          dateMode={settings.dateMode}
          theme={settings.theme}
          onThemeChange={(theme) => update({ theme })}
          showWeekday={settings.showWeekday}
          onDateModeChange={(dateMode) => update({ dateMode })}
          onShowWeekdayChange={(showWeekday) => update({ showWeekday })}
          unit={unit}
          onUnitChange={(unit) => update({ unit })}
          notify={settings.notify}
          onNotifyChange={(patch) => update({ notify: { ...settings.notify, ...patch } })}
          showSwitch={settings.showSwitch}
          onShowSwitchChange={(showSwitch) => update({ showSwitch })}
          fractionUnit={settings.fractionUnit}
          onFractionUnitChange={(fractionUnit) => update({ fractionUnit })}
          placeName={places.current.name}
          onOpenPlaces={() => openSheet('places')}
          onClose={closeSheet}
        />
      )}
    </UiContext.Provider>
  );
}
