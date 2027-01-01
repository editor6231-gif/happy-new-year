import { motion } from 'framer-motion';
import { Sparkles, Star } from 'lucide-react';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { content, hasText } from '../../config/content';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import './Envelope.css';

export type EnvelopePhase = 'sealed' | 'breaking' | 'opening' | 'sliding' | 'revealed';

interface EnvelopeProps {
  onPhaseChange?: (phase: EnvelopePhase) => void;
  onFullyRevealed?: () => void;
  resetSignal?: number;
}

const WAX_PARTICLES = [
  { tx: '-54px', ty: '-36px', size: 8, color: '#FF9DB6' },
  { tx: '-34px', ty: '-58px', size: 6, color: '#8BD4FF' },
  { tx: '-8px', ty: '-66px', size: 7, color: '#FFD1DD' },
  { tx: '24px', ty: '-56px', size: 6, color: '#C8B8FF' },
  { tx: '52px', ty: '-34px', size: 8, color: '#EC84A2' },
  { tx: '60px', ty: '4px', size: 6, color: '#8BD4FF' },
  { tx: '44px', ty: '36px', size: 7, color: '#FF9DB6' },
  { tx: '12px', ty: '48px', size: 6, color: '#FFD1DD' },
  { tx: '-26px', ty: '46px', size: 7, color: '#C8B8FF' },
  { tx: '-56px', ty: '22px', size: 6, color: '#EC84A2' },
  { tx: '-62px', ty: '-8px', size: 5, color: '#FFFFFF' },
  { tx: '38px', ty: '-14px', size: 5, color: '#FFFFFF' },
];

export function Envelope({ onPhaseChange, onFullyRevealed, resetSignal = 0 }: EnvelopeProps) {
  const prefersReduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<EnvelopePhase>('sealed');
  const [flapBehind, setFlapBehind] = useState<boolean>(false);
  const [showParticles, setShowParticles] = useState<boolean>(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  };

  useEffect(() => {
    clearTimers();
    setPhase('sealed');
    setFlapBehind(false);
    setShowParticles(false);
    onPhaseChange?.('sealed');
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetSignal]);

  const setStage = (next: EnvelopePhase) => {
    setPhase(next);
    onPhaseChange?.(next);
  };

  const handleBreakSeal = () => {
    if (phase !== 'sealed') return;
    clearTimers();

    if (prefersReduced) {
      setFlapBehind(true);
      setStage('revealed');
      onFullyRevealed?.();
      return;
    }

    setShowParticles(true);
    setStage('breaking');

    // Stage 2: Start 3D flap rotation upward
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('opening');
      }, 240),
    );

    // Stage 3: Move flap behind letter right as it passes 90deg to prevent clipping
    timersRef.current.push(
      window.setTimeout(() => {
        setFlapBehind(true);
      }, 560),
    );

    // Stage 4: Slide cream cotton-paper letter smoothly out of pocket
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('sliding');
      }, 860),
    );

    // Stage 5: Unfold letter & settle in front cleanly
    timersRef.current.push(
      window.setTimeout(() => {
        setStage('revealed');
        setShowParticles(false);
        onFullyRevealed?.();
      }, 1360),
    );
  };

  const isFlapOpen = phase === 'opening' || phase === 'sliding' || phase === 'revealed';
  const isSliding = phase === 'sliding';
  const isRevealed = phase === 'revealed';
  const isSealBroken = phase !== 'sealed';

  const hasRecipient = hasText(content.recipientName);
  const hasCardMsg = hasText(content.giftCardMessage);

  const hintText =
    phase === 'sealed'
      ? 'Tap the wax seal to open'
      : phase === 'revealed'
        ? ''
        : 'Opening your letter...';

  return (
    <div className="envelope-scene-wrap">
      <motion.div
        className="envelope-assembly"
        initial={prefersReduced ? false : { opacity: 0, y: 56, scale: 0.82 }}
        animate={{ opacity: 1, y: isFlapOpen ? 10 : 0, scale: isFlapOpen ? 0.96 : 1 }}
        transition={{ duration: 0.56, ease: [0.22, 1, 0.36, 1] }}
      >
        <div className="envelope-spotlight" aria-hidden="true" />

        <div className={`envelope-float-frame ${phase === 'sealed' ? 'is-idle-float' : ''}`}>
          {/* Layer 1: Back Panel & Dusty Blush-Pink Inner Lining */}
          <div className="env-back-panel" aria-hidden="true">
            <div className="env-liner-sheen" />
          </div>

          {/* Layer 2: Soft Shadow Under Closed Flap */}
          <div
            className={`env-flap-shadow-hint ${isFlapOpen ? 'is-gone' : ''}`}
            aria-hidden="true"
          />

          {/* Layer 3: Cream Cotton-Paper Letter Card */}
          <div
            className={[
              'env-letter-card',
              isSliding ? 'is-sliding' : '',
              isRevealed ? 'is-settled is-unfolded' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-hidden={!isRevealed}
          >
            <div className="env-letter-inner">
              <div className="env-letter-top">
                <span className="env-letter-tag">
                  {hasRecipient ? `For ${content.recipientName} — 2027` : 'New Year 2027'}
                </span>
                <Sparkles size={14} strokeWidth={1.6} color="#6F63D6" aria-hidden="true" />
              </div>

              <div className="env-letter-fold-body">
                {hasCardMsg ? (
                  <p className="env-letter-message">{content.giftCardMessage}</p>
                ) : (
                  <div className="env-letter-lines" aria-hidden="true">
                    <span className="env-letter-line" />
                    <span className="env-letter-line" style={{ width: '86%' }} />
                    <span className="env-letter-line" style={{ width: '64%' }} />
                  </div>
                )}
                <span style={{ color: 'rgba(111, 99, 214, 0.65)', fontSize: 11 }} aria-hidden="true">
                  —
                </span>
              </div>
            </div>
          </div>

          {/* Layer 4: Front Ivory Cotton-Paper Pocket */}
          <div className="env-front-pocket">
            <div className="env-fold-left" />
            <div className="env-fold-right" />
            <div className="env-fold-bottom-wrap">
              <div className="env-fold-bottom" />
            </div>
            <div className="env-pocket-grain" />
            <div className="env-pocket-border" />

            <div className="env-front-copy">
              {hasRecipient && <p className="env-recipient-script">{content.recipientName}</p>}
              {hintText && <span className="env-hint-label">{hintText}</span>}
            </div>
          </div>

          {/* Layer 5: 3D Rotating Top Flap (Outer Ivory / Inner Blush Pink) */}
          <div
            className={[
              'env-flap-hinge',
              isFlapOpen ? 'is-open' : '',
              flapBehind ? 'is-behind' : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-hidden="true"
          >
            <div className="env-flap-outer">
              <div className="env-pocket-grain" />
            </div>
            <div className="env-flap-inner">
              <div className="env-liner-sheen" />
            </div>
          </div>

          {/* Layer 6: Muted Rose-Pink Wax Seal with Embossed Gold Star */}
          <div className="wax-seal-anchor">
            <button
              type="button"
              onClick={handleBreakSeal}
              disabled={isSealBroken}
              aria-label="Break the rose-pink wax seal to open the envelope"
              className={[
                'wax-seal-btn',
                phase === 'sealed' ? 'anim-seal-pulse' : '',
                isSealBroken ? 'is-broken' : '',
              ]
                .filter(Boolean)
                .join(' ')}
            >
              <span className="wax-seal-ring" aria-hidden="true">
                <Star size={20} strokeWidth={1.7} fill="rgba(255, 255, 255, 0.35)" />
              </span>
            </button>

            {showParticles &&
              WAX_PARTICLES.map((p, idx) => (
                <span
                  key={idx}
                  className="wax-particle"
                  aria-hidden="true"
                  style={
                    {
                      width: `${p.size}px`,
                      height: `${p.size}px`,
                      backgroundColor: p.color,
                      '--tx': p.tx,
                      '--ty': p.ty,
                    } as CSSProperties
                  }
                />
              ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
