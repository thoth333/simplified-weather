import type { Mode } from '../core/simplify';

const OPTIONS: { mode: Mode; label: string }[] = [
  { mode: 'normal', label: '通常' },
  { mode: 'fraction', label: '約分' },
  { mode: 'decimal', label: '小数' },
];

/** Large segmented switch placed under the hero number. */
export function ModeSwitch({ mode, onChange }: { mode: Mode; onChange: (m: Mode) => void }) {
  return (
    <div className="mode-switch" role="group" aria-label="表示切替">
      {OPTIONS.map((o) => (
        <button key={o.mode} type="button" aria-pressed={mode === o.mode} onClick={() => onChange(o.mode)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
