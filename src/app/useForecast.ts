import { useEffect, useState } from 'react';
import { fetchForecast, type Forecast, type Place } from '../data/openMeteo';

export type ForecastState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; forecast: Forecast };

export function useForecast(place: Place): ForecastState {
  const [state, setState] = useState<ForecastState>({ status: 'loading' });
  useEffect(() => {
    let cancelled = false;
    setState({ status: 'loading' });
    fetchForecast(place)
      .then((forecast) => !cancelled && setState({ status: 'ready', forecast }))
      .catch((e: unknown) =>
        !cancelled && setState({ status: 'error', message: e instanceof Error ? e.message : String(e) }),
      );
    return () => {
      cancelled = true;
    };
  }, [place.latitude, place.longitude]);
  return state;
}
