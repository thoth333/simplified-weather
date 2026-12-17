import { useState, type CSSProperties } from 'react';
import { explain, formatPair, type Mode } from '../core/simplify';

interface Props {
  max: number;
  min: number;
  mode: Mode;
  className?: string;
  style?: CSSProperties;
  /** tap to see the calculation (prototype, undecided whether to keep) */
  explainable?: boolean;
}

/** "3 / 2" or "1.5". Tapping reveals the original temperatures and the steps. */
export function Pair({ max, min, mode, className, style, explainable = true }: Props) {
  const [open, setOpen] = useState(false);
  const text = formatPair(max, min, mode);
  const steps = mode === 'fraction' ? explain(max, min) : null;
  const detail = steps ?? `${Math.round(max)} / ${Math.round(min)}`;
  return (
    <span
      className={className}
      style={{ cursor: explainable ? 'pointer' : undefined, ...style }}
      onClick={explainable ? () => setOpen((o) => !o) : undefined}
    >
      {open ? detail : text}
    </span>
  );
}
