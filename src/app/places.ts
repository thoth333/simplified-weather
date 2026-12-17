import { useEffect, useState } from 'react';
import { addPlace, removePlace } from '../core/places';
import type { Place } from '../data/openMeteo';

const KEY = 'simplified-weather.places.v1';
export const TOKYO: Place = { name: '東京', area: '東京都', latitude: 35.6895, longitude: 139.6917 };

interface State {
  current: Place;
  saved: Place[];
}

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as State;
      if (s.current && Array.isArray(s.saved)) return s;
    }
  } catch {
    /* fall through */
  }
  return { current: TOKYO, saved: [TOKYO] };
}

export function usePlaces() {
  const [state, setState] = useState<State>(load);
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state));
  }, [state]);
  return {
    current: state.current,
    saved: state.saved,
    select: (place: Place) => setState((s) => ({ current: place, saved: addPlace(s.saved, place) })),
    remove: (place: Place) =>
      setState((s) => {
        const saved = removePlace(s.saved, place);
        return { saved, current: saved.length ? s.current : TOKYO };
      }),
  };
}
