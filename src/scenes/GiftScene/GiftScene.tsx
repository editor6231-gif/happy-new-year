import { AnimatePresence, motion } from 'framer-motion';
import { Gift, Mail, RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { AmbientBackdrop } from '../../components/AmbientBackdrop/AmbientBackdrop';
import { Envelope, type EnvelopePhase } from '../../components/Envelope/Envelope';
import { GiftBox } from '../../components/GiftBox/GiftBox';
import { Navigation } from '../../components/Navigation/Navigation';
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import './GiftScene.css';

type GiftStage = 'closed' | 'opening' | 'envelope';

interface GiftSceneProps {
  onNext: () => void;
  onBack: () => void;
  onSelectScene: (index: number) => void;
  isTransitioning: boolean;
  resetToken: number;
}

const NAVY_STARS = [
  { top: '16%', left: '14%', char: '✦', color: 'rgba(139, 212, 255, 0.72)', delay: '0s' },
  { top: '22%', right: '17%', char: '·', color: 'rgba(248, 250, 255, 0.65)', delay: '0.8s' },
  { top: '42%', left: '8%', char: '·', color: 'rgba(200, 184, 255, 0.54)', delay: '1.6s' },
  { top: '54%', right: '11%', char: '✦', color: 'rgba(248, 250, 255, 0.62)', delay: '0.5s' },
  { bottom: '20%', left: '20%', char: '✦', color: 'rgba(255, 157, 182, 0.56)', delay: '2.1s' },
  { bottom: '18%', right: '22%', char: '·', color: 'rgba(139, 212, 255, 0.6)', delay: '1.2s' },
  { top: '30%', left: '26%', char: '·', color: 'rgba(248, 250, 255, 0.42)', delay: '1.9s' },
  { top: '26%', right: '30%', char: '·', color: 'rgba(200, 184, 255, 0.5)', delay: '0.3s' },
];

export function GiftScene({
  onNext,
  onBack,
  onSelectScene,
  isTransitioning,
  resetToken,
}: GiftSceneProps) {
  const prefersReduced = usePrefersReducedMotion();
  const [stage, setStage] = useState<GiftStage>('closed');
  const [envelopePhase, setEnvelopePhase] = useState<EnvelopePhase>('sealed');
  const [envelopeResetSignal, setEnvelopeResetSignal] = useState<number>(0);
  const openTimerRef = useRef<number | null>(null);

  const clearOpenTimer = () => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  };

  useEffect(() => {
    clearOpenTimer();
    setStage('closed');
    setEnvelopePhase('sealed');
    setEnvelopeResetSignal((n) => n + 1);
    return clearOpenTimer;
  }, [resetToken]);

  const handleOpenGift = () => {
    if (stage !== 'closed') return;
    clearOpenTimer();

    if (prefersReduced) {
      setStage('envelope');
      return;
    }

    setStage('opening');
    openTimerRef.current = window.setTimeout(() => {
      setStage('envelope');
      openTimerRef.current = null;
    }, 1120);
  };

  const handleRewrap = () => {
    clearOpenTimer();
    setEnvelopePhase('sealed');
    setEnvelopeResetSignal((n) => n + 1);
    setStage('closed');
  };

  const isEnvelopeMode = stage === 'envelope';
  const navVariant = 'dark';
  const isLetterRevealed = envelopePhase === 'revealed';

  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', isEnvelopeMode ? '#080D1E' : '#0B1021');
    }
  }, [isEnvelopeMode]);

  const footerHint =
    stage === 'closed'
      ? 'Tap the gift to open'
      : stage === 'opening'
        ? 'Opening your surprise'
        : isLetterRevealed
          ? 'Your letter is ready'
          : 'Tap the wax seal';

  return (
    <section
      className={`scene-shell gift-scene ${isEnvelopeMode ? 'is-envelope-mode' : ''}`}
      aria-label="Scene 4: The Gift Box and Envelope"
    >
      <AmbientBackdrop variant="soft" />

      {/* Deeper Midnight Spotlight Backdrop for the Envelope Focus */}
      <div className="gift-navy-backdrop texture-navy-fabric" aria-hidden="true">
        {NAVY_STARS.map((star, idx) => (
          <span
            key={idx}
            className="navy-star anim-star-drift"
            style={{
              top: star.top,
              left: star.left,
              right: star.right,
              bottom: star.bottom,
              color: star.color,
              animationDelay: star.delay,
            }}
          >
            {star.char}
          </span>
        ))}
      </div>

      <Navigation
        currentIndex={3}
        variant={navVariant}
        showBack
        onBack={onBack}
        onSelectScene={onSelectScene}
        disabled={isTransitioning}
      />

      <main className="scene-content">
        <div className="gift-stage-layout">
          <div className="gift-heading-group">
            <span className="eyebrow gift-eyebrow">A little surprise</span>
            <h1 className="gift-title">
              {isEnvelopeMode ? (
                <>
                  Sealed <em>just for you</em>
                </>
              ) : (
                <>
                  Wrapped <em>with care</em>
                </>
              )}
            </h1>
          </div>

          <div className="gift-centerpiece">
            <AnimatePresence mode="wait">
              {!isEnvelopeMode ? (
                <motion.div
                  key="gift-box"
                  initial={prefersReduced ? false : { opacity: 0, scale: 0.94 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, scale: 0.9, y: 18 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}
                >
                  <GiftBox isOpening={stage === 'opening'} onOpen={handleOpenGift} />
                </motion.div>
              ) : (
                <motion.div
                  key="envelope"
                  initial={prefersReduced ? false : { opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={prefersReduced ? undefined : { opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                  style={{ width: '100%', display: 'flex', justifyContent: 'center' }}
                >
                  <Envelope
                    resetSignal={envelopeResetSignal}
                    onPhaseChange={setEnvelopePhase}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Stable Action Row */}
          {!isEnvelopeMode ? (
            <div className={`gift-action-row ${stage === 'opening' ? 'is-hidden-slot' : ''}`}>
              <PrimaryButton
                variant="gold"
                onClick={handleOpenGift}
                disabled={stage === 'opening'}
                icon={<Gift size={15} strokeWidth={1.8} />}
              >
                Open your gift
              </PrimaryButton>
            </div>
          ) : (
            <div className={`gift-action-row ${isLetterRevealed ? '' : 'is-hidden-slot'}`}>
              <PrimaryButton
                variant="gold"
                onClick={onNext}
                disabled={!isLetterRevealed || isTransitioning}
                icon={<Mail size={15} strokeWidth={1.8} />}
              >
                Read your note
              </PrimaryButton>

              <PrimaryButton
                variant="outline-dark"
                compact
                onClick={handleRewrap}
                disabled={!isLetterRevealed}
                icon={<RotateCcw size={13} strokeWidth={1.8} />}
              >
                Rewrap
              </PrimaryButton>
            </div>
          )}
        </div>
      </main>

      <footer className="scene-footer">
        <span className="scene-footer-label scene-footer-label--dark">Chapter 04</span>
        <span className="scene-footer-label scene-footer-label--dark">{footerHint}</span>
      </footer>
    </section>
  );
}
