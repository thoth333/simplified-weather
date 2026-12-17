import type { ComponentType } from 'react';
import type { Forecast, Place } from '../data/openMeteo';
import type { Mode } from '../core/simplify';

export interface HomeProps {
  place: Place;
  forecast: Forecast;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
}

export interface Variant {
  id: string;
  /** shown in the dev-only switcher */
  name: string;
  Home: ComponentType<HomeProps>;
}
