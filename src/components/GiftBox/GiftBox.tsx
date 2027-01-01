import type { CSSProperties } from 'react';
import './GiftBox.css';

interface GiftBoxProps {
  isOpening: boolean;
  onOpen: () => void;
}

const SPARKS = [
  { x: '-78px', y: '-86px', s: 1.2 },
  { x: '-42px', y: '-118px', s: 0.9 },
  { x: '0px', y: '-128px', s: 1.35 },
  { x: '44px', y: '-116px', s: 0.85 },
  { x: '82px', y: '-84px', s: 1.15 },
  { x: '-104px', y: '-42px', s: 0.8 },
  { x: '104px', y: '-40px', s: 0.9 },
  { x: '-64px', y: '-56px', s: 0.75 },
  { x: '66px', y: '-54px', s: 0.75 },
  { x: '-18px', y: '-94px', s: 1.05 },
  { x: '22px', y: '-92px', s: 0.95 },
];

export function GiftBox({ isOpening, onOpen }: GiftBoxProps) {
  return (
    <div className={`gift-stage ${isOpening ? 'is-opening' : ''}`}>
      <button
        type="button"
        onClick={onOpen}
        disabled={isOpening}
        aria-label="Open your gift box"
        className="gift-click-target"
      >
        <div className="gift-floor-shadow" aria-hidden="true" />

        <div className={`gift-box-assembly ${isOpening ? '' : 'anim-float'}`} aria-hidden="true">
          <div className="gift-cavity" />
          <div className="gift-inner-glow" />
          <div className="gift-envelope-peek" />

          {/* Box Base */}
          <div className="gift-body">
            <div className="gift-ribbon-v" />
          </div>

          {/* Box Lid + Bow */}
          <div className="gift-lid-wrap">
            <div className="gift-lid">
              <div className="gift-lid-ribbon-v" />
            </div>
            <div className="gift-bow">
              <div className="bow-tail bow-tail--left" />
              <div className="bow-tail bow-tail--right" />
              <div className="bow-loop bow-loop--left" />
              <div className="bow-loop bow-loop--right" />
              <div className="bow-knot" />
            </div>
          </div>

          {/* Sparkle Burst */}
          <div className="gift-burst-layer">
            {SPARKS.map((sp, i) => (
              <span
                key={i}
                className="gift-spark"
                style={
                  {
                    '--gx': sp.x,
                    '--gy': sp.y,
                    width: `${Math.round(9 * sp.s)}px`,
                    height: `${Math.round(9 * sp.s)}px`,
                  } as CSSProperties
                }
              />
            ))}
          </div>
        </div>
      </button>
    </div>
  );
}
