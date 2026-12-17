import type { Mode } from '../core/simplify';

interface Props {
  mode: Mode;
  onChange: (mode: Mode) => void;
  className?: string;
}

export function ModeToggle({ mode, onChange, className = '' }: Props) {
  return (
    <div className={`mode-toggle ${className}`} role="group" aria-label="表示切替">
      <button type="button" aria-pressed={mode === 'normal'} onClick={() => onChange('normal')}>
        通常
      </button>
      <button type="button" aria-pressed={mode === 'fraction'} onClick={() => onChange('fraction')}>
        約分
      </button>
      <button type="button" aria-pressed={mode === 'decimal'} onClick={() => onChange('decimal')}>
        小数
      </button>
    </div>
  );
}
