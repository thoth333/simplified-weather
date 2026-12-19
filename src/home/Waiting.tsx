import { GearButton, PlaceButton } from '../components/HeaderControls';
import './style.css';

interface Props {
  placeName: string;
  /** set when loading failed: shows the message and a retry button */
  error?: { message: string; onRetry: () => void };
}

/** A faint "– / –" where the temperatures will be, shown while loading or after a failure. */
export function Waiting({ placeName, error }: Props) {
  return (
    <div className="home">
      <div className="home-top">
        <span className="home-place">
          <PlaceButton name={placeName} />
        </span>
        <GearButton />
      </div>
      <section className="tb-hero no-switch">
        {/* same rows as the real hero (date, then the big numbers) so nothing jumps when the data arrives */}
        <div className="tb-date">&nbsp;</div>
        <div className={`wait-pair ${error ? '' : 'wait-pulse'}`}>– / –</div>
      </section>
      {error && (
        <div className="wait-msg">
          <p>天気を取得できませんでした</p>
          <small>{error.message}</small>
          <button type="button" onClick={error.onRetry}>
            もう一度読み込む
          </button>
        </div>
      )}
    </div>
  );
}
