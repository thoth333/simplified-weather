import { useUi } from '../app/ui';

/** Place name that opens the place sheet. Inherits the surrounding text style. */
export function PlaceButton({ name }: { name: string }) {
  const { openPlaces } = useUi();
  return (
    <button type="button" className="place-btn" onClick={openPlaces} aria-label={`地点を変更 (${name})`}>
      <span>{name}</span>
      <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
        <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function GearButton() {
  const { openSettings } = useUi();
  return (
    <button type="button" className="gear-btn" onClick={openSettings} aria-label="設定">
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true">
        <path
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinejoin="round"
          d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7zM19.4 13.5a7.7 7.7 0 0 0 0-3l1.9-1.5-1.9-3.3-2.3.9a7.600 7.600 0 0 0-2.600-1.500L14.200 2.600h-3.800l-.3 2.500a7.600 7.600 0 0 0-2.600 1.500l-2.300-.9-1.900 3.300 1.900 1.500a7.700 7.700 0 0 0 0 3l-1.900 1.500 1.900 3.300 2.300-.9a7.600 7.600 0 0 0 2.600 1.500l.3 2.500h3.800l.3-2.500a7.600 7.600 0 0 0 2.600-1.500l2.300.9 1.900-3.300-1.900-1.500z"
        />
      </svg>
    </button>
  );
}
