import { Check } from 'lucide-react';
import type { ReactNode } from 'react';
import { hasText } from '../../config/content';
import './WishCard.css';

export type WishAccent = 'gold' | 'pink' | 'lavender' | 'cream';

interface WishCardProps {
  orderLabel: string;
  title: string;
  wishText: string;
  icon: ReactNode;
  accent: WishAccent;
  isFlipped: boolean;
  isRevealed: boolean;
  onToggle: () => void;
}

export function WishCard({
  orderLabel,
  title,
  wishText,
  icon,
  accent,
  isFlipped,
  isRevealed,
  onToggle,
}: WishCardProps) {
  const filled = hasText(wishText);

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={isFlipped}
      aria-label={`${title} wish card. ${isFlipped ? 'Showing back side. Tap to flip back.' : 'Tap to flip and reveal.'}`}
      className={['wish-card', `wish-card--${accent}`, isFlipped ? 'is-flipped' : '']
        .filter(Boolean)
        .join(' ')}
    >
      <div className="wish-card-inner">
        {/* Front Face */}
        <div className="wish-face wish-face-front texture-stationery">
          <div className="wish-face-inner">
            <span className="wish-label">{orderLabel}</span>

            <div className="wish-icon-group">
              <div className="wish-icon-medallion" aria-hidden="true">
                {icon}
              </div>
              <h2 className="wish-title">{title}</h2>
            </div>

            <span className="wish-status-chip">
              {isRevealed ? (
                <>
                  <Check size={12} strokeWidth={2.5} aria-hidden="true" />
                  <span>Revealed</span>
                </>
              ) : (
                <span>Tap to flip</span>
              )}
            </span>
          </div>
        </div>

        {/* Back Face — keeps elegant editorial layout even when wishText is empty */}
        <div className="wish-face wish-face-back">
          <div className="wish-face-inner">
            <span className="wish-revealed-pill">
              <Check size={10} strokeWidth={2.6} aria-hidden="true" />
              <span>{orderLabel}</span>
            </span>

            <div className="wish-back-content">
              <h3 className="wish-back-title">{title}</h3>
              {filled ? (
                <p className="wish-back-text">{wishText}</p>
              ) : (
                <div className="wish-back-ornament" aria-hidden="true">
                  <span className="wish-back-rule" />
                  <span className="wish-back-emblem">{icon}</span>
                  <span className="wish-back-rule" />
                </div>
              )}
            </div>

            <span style={{ color: 'rgba(16, 22, 43, 0.68)', fontSize: 12 }} aria-hidden="true">
              ✦
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
