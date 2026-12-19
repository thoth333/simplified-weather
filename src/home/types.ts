import type { Forecast, Place } from '../data/openMeteo';
import type { Mode } from '../core/simplify';
import type { Unit } from '../core/unit';

export interface HomeProps {
  place: Place;
  forecast: Forecast;
  mode: Mode;
  /** how the dates in the lists are written */
  dateMode: Mode;
  /** write the weekday after dates */
  showWeekday: boolean;
  unit: Unit;
  onModeChange: (mode: Mode) => void;
  /** show the large 通常/約分/小数 switch under today's numbers */
  showSwitch: boolean;
}
