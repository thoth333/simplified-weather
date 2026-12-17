import { useEffect, useState } from 'react';
import { fetchObservation, withObservation } from '../data/amedas';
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
    // The observation is optional: any failure falls back to the model value.
    Promise.all([fetchForecast(place), fetchObservation(place).catch(() => null)])
      .then(([forecast, obs]) => !cancelled && setState({ status: 'ready', forecast: withObservation(forecast, obs) }))
      .catch((e: unknown) =>
        !cancelled && setState({ status: 'error', message: e instanceof Error ? e.message : String(e) }),
      );
    return () => {
      cancelled = true;
    };
  }, [place.latitude, place.longitude]);
  return state;
}
