import type { IconKey } from '../data/weatherCode';

interface Props {
  kind: IconKey;
  /** night: clear becomes a moon, partly-cloudy gets a moon */
  night?: boolean;
  size?: number;
  className?: string;
}

const CLOUD = 'M15 33a7 7 0 0 1-1-13.9A10 10 0 0 1 33.4 17 8 8 0 0 1 34 33H15z';

function Sun({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const rays = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const [c, s] = [Math.cos(a), Math.sin(a)];
    return (
      <line key={i} x1={cx + c * (r + 3)} y1={cy + s * (r + 3)} x2={cx + c * (r + 6)} y2={cy + s * (r + 6)} />
    );
  });
  return (
    <g>
      <circle cx={cx} cy={cy} r={r} className="ic-sun-fill" />
      <g className="ic-sun-stroke" strokeWidth={2.2} strokeLinecap="round">
        {rays}
      </g>
    </g>
  );
}

function Moon({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  // crescent: big circle minus an offset circle
  const id = `m${cx}${cy}${r}`;
  return (
    <g>
      <mask id={id}>
        <rect x={0} y={0} width={48} height={48} fill="#fff" />
        <circle cx={cx + r * 0.55} cy={cy - r * 0.35} r={r * 0.85} fill="#000" />
      </mask>
      <circle cx={cx} cy={cy} r={r} className="ic-moon-fill" mask={`url(#${id})`} />
    </g>
  );
}

/** Flat weather icon. Colors come from CSS variables so the theme can restyle it. */
export function Icon({ kind, night = false, size = 32, className }: Props) {
  const body = (() => {
    switch (kind) {
      case 'clear':
        return night ? <Moon cx={24} cy={24} r={12} /> : <Sun cx={24} cy={24} r={8} />;
      case 'partly-cloudy':
        return (
          <>
            {night ? <Moon cx={17} cy={16} r={8} /> : <Sun cx={17} cy={16} r={6} />}
            <path d={CLOUD} transform="translate(4 7)" className="ic-cloud-fill" />
          </>
        );
      case 'cloudy':
        return <path d={CLOUD} transform="translate(2 -2)" className="ic-cloud-fill" />;
      case 'fog':
        return (
          <>
            <path d={CLOUD} transform="translate(2 -6)" className="ic-cloud-fill" />
            <g className="ic-rain-stroke" strokeWidth={2.4} strokeLinecap="round">
              <line x1={12} y1={32} x2={36} y2={32} />
              <line x1={16} y1={38} x2={32} y2={38} />
            </g>
          </>
        );
      case 'drizzle':
      case 'rain':
        // smaller cloud, bigger and thicker drops (rain: 4 long, drizzle: 3 short)
        return (
          <>
            <path d={CLOUD} transform="translate(7 -4) scale(.82)" className="ic-cloud-fill" />
            <g className="ic-rain-stroke" strokeWidth={kind === 'rain' ? 3.4 : 3} strokeLinecap="round">
              {kind === 'rain' ? (
                <>
                  <line x1={13} y1={29} x2={10} y2={39} />
                  <line x1={21} y1={29} x2={16.8} y2={43} />
                  <line x1={29} y1={29} x2={26} y2={39} />
                  <line x1={37} y1={29} x2={32.8} y2={43} />
                </>
              ) : (
                <>
                  <line x1={15} y1={30} x2={13} y2={37} />
                  <line x1={24} y1={30} x2={22} y2={37} />
                  <line x1={33} y1={30} x2={31} y2={37} />
                </>
              )}
            </g>
          </>
        );
      case 'snow':
        return (
          <>
            <path d={CLOUD} transform="translate(2 -6)" className="ic-cloud-fill" />
            <g className="ic-snow-stroke" strokeWidth={2.6} strokeLinecap="round">
              {[[13, 36], [24, 41], [35, 36]].map(([cx, cy]) => (
                <g key={cx}>
                  <line x1={cx! - 5} y1={cy} x2={cx! + 5} y2={cy} />
                  <line x1={cx! - 2.5} y1={cy! - 4.3} x2={cx! + 2.5} y2={cy! + 4.3} />
                  <line x1={cx! - 2.5} y1={cy! + 4.3} x2={cx! + 2.5} y2={cy! - 4.3} />
                </g>
              ))}
            </g>
          </>
        );
      case 'thunder':
        return (
          <>
            <path d={CLOUD} transform="translate(2 -6)" className="ic-cloud-fill" />
            <polygon points="25,28 19,38 24,38 22,45 31,34 26,34 28,28" className="ic-bolt-fill" />
          </>
        );
    }
  })();
  return (
    <svg className={`icon ${className ?? ''}`} width={size} height={size} viewBox="0 0 48 48" aria-hidden="true">
      {body}
    </svg>
  );
}
