import type { Forecast, Place } from '../data/openMeteo';
import type { Mode } from '../core/simplify';

export interface HomeProps {
  place: Place;
  forecast: Forecast;
  mode: Mode;
  onModeChange: (mode: Mode) => void;
  /** show the large 通常/約分/小数 switch under today's numbers */
  showSwitch: boolean;
}
