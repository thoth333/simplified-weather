import type { ComponentType } from 'react';
import type { Forecast, Place } from '../data/openMeteo';
import type { Mode } from '../core/simplify';

export interface HomeProps {
  place: Place;
  forecast: Forecast;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  /** extra root class (variants of the same design) */
  rootClass?: string;
  /** show the large 通常/約分/小数 switch under the hero */
  bigSwitch?: boolean;
  /** user setting: hide the big switch even on variants that have it */
  showSwitch?: boolean;
}

export interface Variant {
  id: string;
  /** shown in the dev-only switcher */
  name: string;
  Home: ComponentType<HomeProps>;
}
