import { Icon } from './Icon';
import type { IconKey } from '../data/weatherCode';

/** Weather icon on a rounded colored tile (Weathernews style). Colors in CSS via data-k. */
export function Tile({ kind, night, size = 56 }: { kind: IconKey; night?: boolean; size?: number }) {
  return (
    <span className="wn-tile" data-k={kind} style={{ width: size, height: size, borderRadius: size * 0.2 }}>
      <Icon kind={kind} night={night} size={size * 0.8} />
    </span>
  );
}
