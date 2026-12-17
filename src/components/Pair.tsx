import { useState, type CSSProperties } from 'react';
import { explain, reduce, toDecimal, type Mode } from '../core/simplify';

interface Props {
  max: number;
  min: number;
  mode: Mode;
  className?: string;
  style?: CSSProperties;
  /** tap to see the original temperatures and the steps (prototype, may be dropped) */
  explainable?: boolean;
}

/**
 * "3 / 2" (fraction) or "1.5" (decimal), as separate spans so each side can
 * color the max and min sides. Tapping toggles the original values / steps.
 */
export function Pair({ max, min, mode, className = '', style, explainable = true }: Props) {
  const [open, setOpen] = useState(false);
  const r = reduce(max, min);
  const handlers = explainable && mode !== 'normal'
    ? { onClick: () => setOpen((o) => !o), role: 'button' as const, tabIndex: 0 }
    : {};
  let content;
  if (open) {
    const steps = mode === 'fraction' ? explain(max, min) : null;
    content = <span className="pair-detail">{steps ?? `${r.max} / ${r.min}`}</span>;
  } else if (mode === 'normal') {
    content = (
      <>
        <span className="pair-max">{r.max}<span className="pair-unit">℃</span></span>
        <span className="pair-sep"> / </span>
        <span className="pair-min">{r.min}<span className="pair-unit">℃</span></span>
      </>
    );
  } else if (mode === 'fraction') {
    content = (
      <>
        <span className="pair-max">{r.num}<span className="pair-unit pair-unit-frac">℃</span></span>
        <span className="pair-sep"> / </span>
        <span className="pair-min">{r.den}<span className="pair-unit pair-unit-frac">℃</span></span>
      </>
    );
  } else {
    content = <span className="pair-dec">{toDecimal(max, min).text}</span>;
  }
  return (
    <span className={`pair ${className}`} style={style} {...handlers}>
      {content}
    </span>
  );
}
