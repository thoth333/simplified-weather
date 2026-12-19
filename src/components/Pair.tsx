import type { CSSProperties } from 'react';
import { reduce, toDecimal, type Mode } from '../core/simplify';
import { unitSymbol, type Unit } from '../core/unit';

interface Props {
  max: number;
  min: number;
  mode: Mode;
  unit?: Unit;
  className?: string;
  style?: CSSProperties;
}

/** "3 / 2" (fraction) or "1.5" (decimal), as separate spans so each side can color the max and min sides. */
export function Pair({ max, min, mode, unit = 'C', className = '', style }: Props) {
  const r = reduce(max, min);
  const u = unitSymbol(unit);
  let content;
  if (mode === 'normal') {
    content = (
      <>
        <span className="pair-max">{r.max}<span className="pair-unit">{u}</span></span>
        <span className="pair-sep"> / </span>
        <span className="pair-min">{r.min}<span className="pair-unit">{u}</span></span>
      </>
    );
  } else if (mode === 'fraction') {
    content = (
      <>
        <span className="pair-max">{r.num}<span className="pair-unit pair-unit-frac">{u}</span></span>
        <span className="pair-sep"> / </span>
        <span className="pair-min">{r.den}<span className="pair-unit pair-unit-frac">{u}</span></span>
      </>
    );
  } else {
    content = <span className="pair-dec">{toDecimal(max, min).text}</span>;
  }
  return (
    <span className={`pair ${className}`} style={style}>
      {content}
    </span>
  );
}
