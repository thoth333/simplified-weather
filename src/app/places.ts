import { useEffect, useState } from 'react';
import { addPlace, removePlace, samePlace } from '../core/places';
import type { Place } from '../data/openMeteo';

const KEY = 'simplified-weather.places.v1';
export const TOKYO: Place = { name: '東京', area: '東京都', latitude: 35.6895, longitude: 139.6917 };

interface State {
  current: Place;
  saved: Place[];
}

/** Before 現在地 became its own entry it was saved as a favorite with fixed coordinates. */
const isLegacyHere = (p: Place) => p.name === '現在地' && !p.area && !p.gps;

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s.current && Array.isArray(s.saved)) {
        return {
          current: isLegacyHere(s.current) ? { ...s.current, gps: true } : s.current,
          saved: s.saved.filter((p) => !isLegacyHere(p) && !p.gps),
        };
      }
    }
  } catch {
    /* fall through */
  }
  return { current: TOKYO, saved: [TOKYO] };
}

export type LocateError = 'unsupported' | 'denied' | 'failed';

/** Device position (the WebView asks the OS for permission the first time). */
export function locate(maximumAge: number): Promise<{ latitude: number; longitude: number }> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject('unsupported' satisfies LocateError);
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ latitude: pos.coords.latitude, longitude: pos.coords.longitude }),
      (err) => reject((err.code === err.PERMISSION_DENIED ? 'denied' : 'failed') satisfies LocateError),
      { timeout: 10000, maximumAge },
    );
  });
}

const hereAt = (pos: { latitude: number; longitude: number }): Place => ({ name: '現在地', area: '', ...pos, gps: true });

export function usePlaces() {
  const [state, setState] = useState<State>(load);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);

  // While 現在地 is shown, follow the device: on start and whenever the app comes back to the front.
  const following = state.current.gps === true;
  useEffect(() => {
    if (!following) return;
    let cancelled = false;
    const refresh = () =>
      locate(300000)
        .then((pos) => {
          if (cancelled) return;
          setState((s) => (s.current.gps && !samePlace(s.current, hereAt(pos)) ? { ...s, current: hereAt(pos) } : s));
        })
        .catch(() => undefined); // keep the last known position
    refresh();
    const onVisible = () => document.visibilityState === 'visible' && refresh();
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [following]);

  return {
    current: state.current,
    saved: state.saved,
    select: (place: Place) => setState((s) => ({ current: place, saved: addPlace(s.saved, place) })),
    /** Rejects with a LocateError when the position cannot be had. */
    selectHere: async () => {
      const pos = await locate(60000);
      setState((s) => ({ ...s, current: hereAt(pos) }));
    },
    remove: (place: Place) => setState((s) => ({ ...s, saved: removePlace(s.saved, place) })),
  };
}
