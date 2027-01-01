import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import {
  GlassShimmerButton,
  SceneTopChrome,
} from '../../components/MotionPrimitives/MotionPrimitives';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { EASE_INK, triggerHaptic } from '../../motion/tokens';
import { KeepsakeBox3D } from './KeepsakeBox3D';
import styles from './GiftEnvelopeExperience.module.css';

/**
 * Personal letter for Divya (Scene 5 cotton stationery sheet).
 */
const PERSONAL_LETTER_TEXT = `Happyyy New Yearrr Divyaaa!! 🥳😂

Honestly, 2026 mein tujhse milna was so unexpected, but definitely one of the best things that happened! Kab socha tha ki itni achhi friendship ho jayegi 😂 You're genuinely one of the best people I've met this year!

Bas 2027 mein bhi aisi hi rehna, aur haan yaar, Instagram aur reels se thoda break liya kar, har waqt scroll karna zaroori nahi hai 😭😂

Baaki, hope tera ye saal ekdum mast jaaye, saare plans successful ho aur dher saari achhi memories bane!

And yes, 2027 mein bhi friends hain hum, friendship ka subscription renew ho chuka hai, no cancellation allowed 😂🤝

Have a crazyyy year ahead!! ✨`;

export type GiftLetterBeat =
  | 'dropping'
  | 'box-idle'
  | 'opening'
  | 'envelope-idle'
  | 'envelope-open'
  | 'letter-reading';

interface GiftEnvelopeExperienceProps {
  /** 'gift' starts at Beat 1 (dropping box); 'letter' opens directly to Scene 5 blank stationery. */
  initialMode: 'gift' | 'letter';
  /** Called when the user navigates back from Scene 4 (to Scene 3). */
  onBackToWishes: () => void;
  /** Called when Scene 4 seamlessly settles into Scene 5 or when stepping back from 5 → 4. */
  onSyncSceneStep: (step: 'gift' | 'personal-note') => void;
  /** Called when the user clicks "Continue →" from Scene 5 to Scene 6 Finale. */
  onContinueToFinale: () => void;
  isTransitioning?: boolean;
}

export function GiftEnvelopeExperience({
  initialMode,
  onBackToWishes,
  onSyncSceneStep,
  onContinueToFinale,
  isTransitioning = false,
}: GiftEnvelopeExperienceProps) {
  const prefersReduced = usePrefersReducedMotion();
  const uid = useId().replace(/:/g, '');
  const envGrainId = `${uid}-env-grain`;
  const letterGrainId = `${uid}-letter-grain`;

  const [beat, setBeat] = useState<GiftLetterBeat>(() => {
    if (initialMode === 'letter') return 'letter-reading';
    return prefersReduced ? 'box-idle' : 'dropping';
  });
  const [flapBehind, setFlapBehind] = useState<boolean>(false);
  const [showFlecks, setShowFlecks] = useState<boolean>(false);
  const [playSheen, setPlaySheen] = useState<boolean>(false);
  const [dropRunId, setDropRunId] = useState<number>(0);
  const [boxImpatient, setBoxImpatient] = useState<boolean>(false);
  const [scrollLocked, setScrollLocked] = useState<boolean>(false);
  const [canScroll, setCanScroll] = useState<boolean>(false);
  const [scrollRatio, setScrollRatio] = useState<number>(0);
  const [atBottom, setAtBottom] = useState<boolean>(true);

  const timersRef = useRef<number[]>([]);
  const scrollAreaRef = useRef<HTMLDivElement | null>(null);
  const clearTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  // Split verbatim letter strictly into paragraphs for lightweight stagger (zero text mutation)
  const letterParagraphs = PERSONAL_LETTER_TEXT.split('\n\n');

  // Impatient gentle caption swap if user pauses on closed keepsake box for ~4.5s
  useEffect(() => {
    if (beat !== 'box-idle') {
      setBoxImpatient(false);
      return;
    }
    const id = window.setTimeout(() => {
      setBoxImpatient(true);
    }, 4500);
    return () => window.clearTimeout(id);
  }, [beat, dropRunId]);

  // Measure whether letter overflows its container (for subtle bottom fade & progress hairline)
  const measureLetterScroll = useCallback(() => {
    const el = scrollAreaRef.current;
    if (!el) return;
    const overflow = el.scrollHeight > el.clientHeight + 2;
    setCanScroll(overflow);
    if (!overflow) {
      setScrollRatio(0);
      setAtBottom(true);
      return;
    }
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    const ratio = Math.max(0, Math.min(1, el.scrollTop / maxScroll));
    setScrollRatio(ratio);
    setAtBottom(el.scrollTop >= maxScroll - 6);
  }, []);

  // Clean up timers on unmount
  useEffect(() => clearTimers, [clearTimers]);

  // Beat 1: Drop from above -> land with soft squash/settle -> haptic tick -> idle float
  useEffect(() => {
    if (beat !== 'dropping') return;
    if (prefersReduced) {
      setBeat('box-idle');
      return;
    }

    const landingHaptic = window.setTimeout(() => {
      triggerHaptic(18);
    }, 520);

    const toIdle = window.setTimeout(() => {
      setBeat('box-idle');
    }, 920);

    timersRef.current.push(landingHaptic, toIdle);
    return () => {
      window.clearTimeout(landingHaptic);
      window.clearTimeout(toIdle);
    };
  }, [beat, dropRunId, prefersReduced]);

  // Sync Scene 4 (04/06) <-> Scene 5 (05/06) URL hash cleanly with parent App state
  const isLetterScene = beat === 'letter-reading';
  useEffect(() => {
    onSyncSceneStep(isLetterScene ? 'personal-note' : 'gift');
  }, [isLetterScene, onSyncSceneStep]);

  // Reset scrollTop=0, briefly lock scroll during 3D unfold, then measure overflow safely
  useEffect(() => {
    if (!isLetterScene) {
      setScrollLocked(false);
      setCanScroll(false);
      setScrollRatio(0);
      setAtBottom(true);
      return;
    }

    const el = scrollAreaRef.current;
    if (el) el.scrollTop = 0;

    setScrollLocked(!prefersReduced);
    const unlockId = window.setTimeout(
      () => {
        setScrollLocked(false);
        measureLetterScroll();
      },
      prefersReduced ? 40 : 720,
    );

    const onResize = () => measureLetterScroll();
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onResize, { passive: true });

    let cancelled = false;
    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (!cancelled) measureLetterScroll();
      });
    }
    const fontFallbackId = window.setTimeout(measureLetterScroll, 850);

    return () => {
      cancelled = true;
      window.clearTimeout(unlockId);
      window.clearTimeout(fontFallbackId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onResize);
    };
  }, [isLetterScene, dropRunId, prefersReduced, measureLetterScroll]);

  // Beat 2: Tap box -> anticipation dip -> lid lifts + sleeve slides + flecks + envelope emerges
  const handleOpenBox = useCallback(() => {
    if (beat !== 'box-idle') return;
    clearTimers();
    triggerHaptic(12);

    if (prefersReduced) {
      setBeat('envelope-idle');
      return;
    }

    setBeat('opening');
    setShowFlecks(true);

    timersRef.current.push(
      window.setTimeout(() => {
        setBeat('envelope-idle');
      }, 880),
    );

    timersRef.current.push(
      window.setTimeout(() => {
        setShowFlecks(false);
      }, 1500),
    );
  }, [beat, clearTimers, prefersReduced]);

  // Beat 3 -> Beat 4: Tap envelope -> straighten -> 3D flap flip -> letter rises -> expands to Scene 5
  const handleOpenEnvelope = useCallback(() => {
    if (beat !== 'envelope-idle') return;
    clearTimers();
    triggerHaptic(12);

    if (prefersReduced) {
      setFlapBehind(true);
      setBeat('letter-reading');
      return;
    }

    setBeat('envelope-open');
    setPlaySheen(true);

    // Swap flap z-index right past 90deg so rising letter glides cleanly between back and front pocket
    timersRef.current.push(
      window.setTimeout(() => {
        setFlapBehind(true);
      }, 360),
    );

    // Poetic pause after card glides up, then expand smoothly into Scene 5 blank stationery
    timersRef.current.push(
      window.setTimeout(() => {
        setBeat('letter-reading');
      }, 1280),
    );
  }, [beat, clearTimers, prefersReduced]);

  // Replay entire Scene 4 -> Scene 5 surprise cleanly from Beat 1 drop
  const handleReplaySurprise = useCallback(() => {
    clearTimers();
    setFlapBehind(false);
    setShowFlecks(false);
    setPlaySheen(false);
    setDropRunId((n) => n + 1);
    setBeat(prefersReduced ? 'box-idle' : 'dropping');
  }, [clearTimers, prefersReduced]);

  // Context-aware minimal Back link
  const handleBackClick = useCallback(() => {
    if (isTransitioning) return;
    if (beat === 'letter-reading' && initialMode !== 'letter') {
      clearTimers();
      setFlapBehind(false);
      setPlaySheen(false);
      setBeat('envelope-idle');
      return;
    }
    onBackToWishes();
  }, [beat, clearTimers, initialMode, isTransitioning, onBackToWishes]);

  const showBoxLayer = beat === 'dropping' || beat === 'box-idle' || beat === 'opening' || beat === 'envelope-idle';
  const showEnvelopeLayer = beat === 'opening' || beat === 'envelope-idle' || beat === 'envelope-open' || beat === 'letter-reading';
  const isEnvelopeFlapOpen = beat === 'envelope-open' || beat === 'letter-reading';
  const isFocusBlurred = beat === 'envelope-open' || beat === 'letter-reading';
  const showTopHeading = beat === 'dropping' || beat === 'box-idle';

  const sceneLabel = isLetterScene ? '05 / 06' : '04 / 06';
  const hasLetterContent = PERSONAL_LETTER_TEXT.trim().length > 0;

  return (
    <section
      className={styles.root}
      aria-label={isLetterScene ? 'Scene 5: Personal Letter' : 'Scene 4: Interactive Gift and Envelope'}
    >
      {/* Shared subtle SVG paper grain filters for envelope & letter */}
      <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
        <defs>
          <filter id={envGrainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.88" numOctaves="3" stitchTiles="stitch" />
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.06 0" />
          </filter>
          <filter id={letterGrainId}>
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" stitchTiles="stitch" />
            <feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.05 0" />
          </filter>
        </defs>
      </svg>

      {/* Sibling frosted focus wash during envelope open & letter reading
          (strictly outside the preserve-3d KeepsakeBox3D ancestor tree) */}
      <div
        className={`${styles.focusBlurWash} ${isFocusBlurred ? styles.focusBlurWashActive : ''}`}
        aria-hidden="true"
      />

      {/* Unified plain-text top chrome (double-tap 04/06 or 05/06 replays Scene 4 drop) */}
      <div className={styles.topBarWrap}>
        <SceneTopChrome
          label={sceneLabel}
          showBack
          onBack={handleBackClick}
          onDoubleTapCounter={handleReplaySurprise}
          backAriaLabel={isLetterScene && initialMode !== 'letter' ? 'Back to envelope' : 'Back to wishes'}
          counterAriaLabel={`${isLetterScene ? 'Scene 5' : 'Scene 4'} of 6. Double-tap to replay gift surprise.`}
          disabled={isTransitioning}
        />
      </div>

      {/* Main Choreography Stage */}
      <main className={styles.stage}>
        {/* Quiet editorial heading during Box state */}
        <AnimatePresence>
          {showTopHeading && (
            <motion.h1
              key="one-last-thing"
              className={styles.topHeading}
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              One last <em>thing.</em>
            </motion.h1>
          )}
        </AnimatePresence>

        <div className={styles.interactiveCore}>
          {/* ----------------------------------------------------------
              BEATS 1 & 2: True 6-sided CSS 3D Keepsake Gift Box (#2C234B)
              NOTE: NO opacity < 1 / filter / overflow on wrapper while 3D active!
              ---------------------------------------------------------- */}
          <AnimatePresence>
            {showBoxLayer && (
              <motion.div
                key={`keepsake-box-${dropRunId}`}
                className={styles.boxAnchor}
                initial={{ opacity: 1 }}
                animate={
                  beat === 'envelope-idle'
                    ? { opacity: 0, y: 42, scale: 0.88 }
                    : { opacity: 1, y: 0, scale: 1 }
                }
                exit={{ opacity: 0, y: 46, scale: 0.86 }}
                transition={{ duration: 0.58, delay: beat === 'envelope-idle' ? 0.14 : 0, ease: [0.22, 1, 0.36, 1] }}
                style={{ pointerEvents: beat === 'box-idle' ? 'auto' : 'none' }}
              >
                <KeepsakeBox3D
                  phase={beat as 'dropping' | 'box-idle' | 'opening' | 'envelope-idle'}
                  prefersReduced={prefersReduced}
                  showFlecks={showFlecks}
                  onOpen={handleOpenBox}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {/* ----------------------------------------------------------
              BEATS 2, 3 & 4: Blush-Coral Cotton Envelope (#F2C4CF)
              Physically emerges UPWARD from INSIDE the open hollow box cavity!
              ---------------------------------------------------------- */}
          <AnimatePresence>
            {showEnvelopeLayer && (
              <motion.div
                key={`cotton-envelope-${dropRunId}`}
                className={styles.envelopeAnchor}
                initial={
                  prefersReduced
                    ? { opacity: 1, y: 0, scale: 1, rotate: -1.5 }
                    : { opacity: 0, y: 18, scale: 0.3, rotate: -5 }
                }
                animate={
                  beat === 'opening'
                    ? {
                        opacity: [0, 1, 1],
                        y: [18, -96, -54],
                        scale: [0.3, 0.44, 0.78],
                        rotate: [-5, -2.8, -2],
                      }
                    : beat === 'envelope-idle'
                      ? {
                          opacity: 1,
                          y: prefersReduced ? 0 : [0, -3, 0],
                          scale: 1,
                          rotate: -1.5,
                        }
                      : beat === 'envelope-open'
                        ? { opacity: 1, y: 42, scale: 0.97, rotate: 0 }
                        : { opacity: 0, y: 112, scale: 0.9, rotate: -4 }
                }
                exit={{ opacity: 0, y: 96, scale: 0.88, pointerEvents: 'none' }}
                transition={
                  beat === 'opening'
                    ? {
                        duration: 0.72,
                        delay: 0.16,
                        times: [0, 0.56, 1],
                        ease: [0.22, 1, 0.36, 1],
                      }
                    : beat === 'envelope-idle'
                      ? {
                          y: {
                            duration: 4.8,
                            repeat: prefersReduced ? 0 : Infinity,
                            ease: 'easeInOut',
                          },
                          opacity: { duration: 0.4 },
                          scale: { type: 'spring', stiffness: 190, damping: 24 },
                          rotate: { type: 'spring', stiffness: 170, damping: 22 },
                        }
                      : { type: 'spring', stiffness: 160, damping: 22 }
                }
                style={{
                  pointerEvents: beat === 'envelope-idle' ? 'auto' : 'none',
                  zIndex: beat === 'letter-reading' ? 12 : 24,
                }}
              >
                <button
                  type="button"
                  className={styles.envelopeHitArea}
                  onClick={handleOpenEnvelope}
                  disabled={beat !== 'envelope-idle'}
                  aria-label="Open envelope addressed to Divya"
                >
                  <div className={styles.envelopeStack}>
                    {/* Layer 1: Inner Back Wall */}
                    <div className={styles.envBack} aria-hidden="true">
                      <div className={styles.envBackInnerShade} />
                    </div>

                    {/* Layer 2: 3D Rounded Top Closure Flap
                        Swaps to z-index 5 once past 90deg so letter glides cleanly in front */}
                    <div
                      className={[
                        styles.envFlapHinge,
                        isEnvelopeFlapOpen ? styles.envFlapHingeOpen : '',
                        flapBehind ? styles.envFlapHingeBehind : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                    >
                      {/* Outer Closed Face (with "To, Divya" in deep plum ink) */}
                      <div className={`${styles.envFlapFace} ${styles.envFlapOuter}`}>
                        <svg
                          viewBox="0 0 392 154"
                          preserveAspectRatio="none"
                          width="100%"
                          height="100%"
                          aria-hidden="true"
                        >
                          <defs>
                            <clipPath id={`${uid}-flap-outer-clip`}>
                              <path d="M 16 0 L 376 0 Q 392 0 392 16 L 392 18 Q 392 26 384 32 L 214 140 Q 196 151 178 140 L 8 32 Q 0 26 0 18 L 0 16 Q 0 0 16 0 Z" />
                            </clipPath>
                          </defs>
                          <path
                            d="M 16 0 L 376 0 Q 392 0 392 16 L 392 18 Q 392 26 384 32 L 214 140 Q 196 151 178 140 L 8 32 Q 0 26 0 18 L 0 16 Q 0 0 16 0 Z"
                            fill="#F2C4CF"
                          />
                          <rect
                            width="392"
                            height="154"
                            filter={`url(#${envGrainId})`}
                            clipPath={`url(#${uid}-flap-outer-clip)`}
                          />
                          <path
                            d="M 8 28 L 178 136 Q 196 147 214 136 L 384 28"
                            fill="none"
                            stroke="rgba(61, 29, 43, 0.12)"
                            strokeWidth="1"
                          />
                        </svg>
                        <div className={styles.envFlapPrint}>
                          <span className={styles.envToLabel}>To,</span>
                          <span className={styles.envRecipientName}>Divya</span>
                        </div>
                      </div>

                      {/* Inner Opened Flap Face (soft blush-pink interior) */}
                      <div className={`${styles.envFlapFace} ${styles.envFlapInner}`} aria-hidden="true">
                        <svg
                          viewBox="0 0 392 154"
                          preserveAspectRatio="none"
                          width="100%"
                          height="100%"
                        >
                          <defs>
                            <clipPath id={`${uid}-flap-inner-clip`}>
                              <path d="M 16 154 L 376 154 Q 392 154 392 138 L 392 136 Q 392 128 384 122 L 214 14 Q 196 3 178 14 L 8 122 Q 0 128 0 136 L 0 138 Q 0 154 16 154 Z" />
                            </clipPath>
                          </defs>
                          <path
                            d="M 16 154 L 376 154 Q 392 154 392 138 L 392 136 Q 392 128 384 122 L 214 14 Q 196 3 178 14 L 8 122 Q 0 128 0 136 L 0 138 Q 0 154 16 154 Z"
                            fill="#E4AEB9"
                          />
                          <rect
                            width="392"
                            height="154"
                            filter={`url(#${envGrainId})`}
                            clipPath={`url(#${uid}-flap-inner-clip)`}
                          />
                        </svg>
                      </div>
                    </div>

                    {/* Soft crease shadow under closed top flap */}
                    <div
                      className={`${styles.envFlapShadow} ${isEnvelopeFlapOpen ? styles.envFlapShadowHidden : ''}`}
                      aria-hidden="true"
                    >
                      <svg viewBox="0 0 392 265" preserveAspectRatio="none" width="100%" height="100%">
                        <path
                          d="M 0 18 L 178 144 Q 196 156 214 144 L 392 18 L 392 34 L 214 156 Q 196 168 178 156 L 0 34 Z"
                          fill="rgba(61, 29, 43, 0.14)"
                        />
                      </svg>
                    </div>

                    {/* Tiny blind-debossed dot detail beneath the flap tip */}
                    <div
                      className={`${styles.blindDot} ${isEnvelopeFlapOpen ? styles.blindDotHidden : ''}`}
                      aria-hidden="true"
                    />

                    {/* Layer 3: Soft-White Blank Letter Sheet Rising BETWEEN back wall & front pocket */}
                    <motion.div
                      className={styles.envLetterPeek}
                      aria-hidden="true"
                      initial={{ y: 24, opacity: 0 }}
                      animate={
                        beat === 'envelope-open'
                          ? { y: -116, opacity: 1 }
                          : beat === 'letter-reading'
                            ? { y: -146, opacity: 0 }
                            : { y: 24, opacity: 0 }
                      }
                      transition={{
                        y: { duration: 0.72, delay: beat === 'envelope-open' ? 0.34 : 0, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.28, delay: beat === 'envelope-open' ? 0.32 : 0 },
                      }}
                    >
                      <div className={styles.envLetterPeekHeader}>
                        <span className={styles.envLetterPeekFor}>For Divya</span>
                        <span className={styles.envLetterPeekYear}>2027</span>
                      </div>
                      <span
                        className={`${styles.paperSheen} ${playSheen ? styles.paperSheenActive : ''}`}
                        aria-hidden="true"
                      />
                    </motion.div>

                    {/* Layer 4: Front Triangular Pocket (softly rounded bottom-tip apex + diagonal side seams) */}
                    <div className={styles.envFrontPocket} aria-hidden="true">
                      <svg
                        className={styles.envPocketSvg}
                        viewBox="0 0 392 265"
                        preserveAspectRatio="none"
                      >
                        <defs>
                          <linearGradient id={`${uid}-pocket-l`} x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0%" stopColor="#F5CBD5" />
                            <stop offset="100%" stopColor="#EBB8C5" />
                          </linearGradient>
                          <linearGradient id={`${uid}-pocket-r`} x1="1" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#F4C9D3" />
                            <stop offset="100%" stopColor="#E9B5C2" />
                          </linearGradient>
                          <linearGradient id={`${uid}-pocket-b`} x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#F7CFD9" />
                            <stop offset="100%" stopColor="#EEC0CC" />
                          </linearGradient>
                        </defs>

                        {/* Left side fold */}
                        <polygon points="0,0 202,136 0,265" fill={`url(#${uid}-pocket-l)`} />
                        {/* Right side fold */}
                        <polygon points="392,0 190,136 392,265" fill={`url(#${uid}-pocket-r)`} />
                        {/* Diagonal fold seams */}
                        <line x1="0" y1="0" x2="196" y2="136" stroke="rgba(61,29,43,0.08)" strokeWidth="1" />
                        <line x1="392" y1="0" x2="196" y2="136" stroke="rgba(61,29,43,0.08)" strokeWidth="1" />
                        {/* Bottom triangular pocket flap with softly rounded apex */}
                        <path
                          d="M 0 265 L 0 250 Q 0 242 8 236 L 176 126 Q 196 114 216 126 L 384 236 Q 392 242 392 250 L 392 265 Z"
                          fill={`url(#${uid}-pocket-b)`}
                        />
                        <path
                          d="M 4 240 L 176 128 Q 196 116 216 128 L 388 240"
                          fill="none"
                          stroke="rgba(255,255,255,0.42)"
                          strokeWidth="1"
                        />
                        {/* Fine matte paper grain over front pocket */}
                        <rect width="392" height="265" filter={`url(#${envGrainId})`} />
                      </svg>
                    </div>
                  </div>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* ----------------------------------------------------------
              BEAT 4 / SCENE 5: Archival Cotton Stationery Stack (#FAF8FC)
              Tactile envelope-pull + bi-fold paper-unfold entrance.
              ---------------------------------------------------------- */}
          <AnimatePresence>
            {isLetterScene && (
              <motion.div
                key={`letter-reading-${dropRunId}`}
                className={styles.letterStage}
                initial={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 64, scale: 0.88, rotate: -2 }
                }
                animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                exit={
                  prefersReduced
                    ? { opacity: 0 }
                    : { opacity: 0, y: 36, scale: 0.94 }
                }
                transition={{
                  duration: prefersReduced ? 0.25 : 0.72,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <div className={styles.letterStackWrap}>
                  {/* Blush-coral offset backing peek sheet (tucked strictly behind via translateZ(-2px)) */}
                  <motion.div
                    className={styles.letterBackingCard}
                    aria-hidden="true"
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{
                      duration: prefersReduced ? 0.25 : 0.62,
                      delay: prefersReduced ? 0 : 0.16,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  />

                  {/* Separate 3D unfold panel — ZERO overflow/filter/backdrop-filter on this wrapper! */}
                  <motion.div
                    className={styles.letterFold3D}
                    initial={prefersReduced ? false : { rotateX: -14, scaleY: 0.95 }}
                    animate={{ rotateX: 0, scaleY: 1 }}
                    transition={{
                      duration: prefersReduced ? 0.25 : 0.72,
                      delay: prefersReduced ? 0 : 0.06,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <article
                      className={styles.letterSheet}
                      aria-label="Personal letter for Divya"
                    >
                      <svg className={styles.letterGrain} width="100%" height="100%" aria-hidden="true">
                        <rect width="100%" height="100%" filter={`url(#${letterGrainId})`} />
                      </svg>

                      {/* Blind-debossed hairline frame + subtle double-rule top/bottom accents */}
                      <div className={styles.letterDebossedFrame} aria-hidden="true" />
                      <div className={styles.letterDoubleRuleTop} aria-hidden="true" />
                      <div className={styles.letterDoubleRuleBottom} aria-hidden="true" />

                      {/* Reading progress hairline — visible ONLY when letter genuinely overflows */}
                      {canScroll && (
                        <div className={styles.letterScrollTrack} aria-hidden="true">
                          <div
                            className={styles.letterScrollFill}
                            style={{ transform: `scaleX(${scrollRatio})` }}
                          />
                        </div>
                      )}

                      {/* Realistic horizontal bi-fold paper crease (pure opacity settle) */}
                      <motion.div
                        className={styles.letterCrease}
                        aria-hidden="true"
                        initial={prefersReduced ? false : { opacity: 0.95 }}
                        animate={{ opacity: 0.82 }}
                        transition={{ duration: 0.85, delay: 0.18 }}
                      />

                      {/* Subtle diagonal cotton-paper unfold sheen */}
                      {!prefersReduced && (
                        <motion.span
                          className={styles.letterUnfoldSheen}
                          aria-hidden="true"
                          initial={{ x: '-125%', opacity: 0 }}
                          animate={{ x: '220%', opacity: [0, 0.82, 0] }}
                          transition={{ duration: 0.86, delay: 0.22, ease: EASE_INK }}
                        />
                      )}

                      {/* Separate scrollable child container (scroll-locked briefly during unfold) */}
                      <div
                        ref={scrollAreaRef}
                        className={[
                          styles.letterInner,
                          scrollLocked ? styles.letterScrollLocked : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        onScroll={measureLetterScroll}
                      >
                        {/* Minimal Correspondence Letterhead */}
                        <motion.header
                          className={styles.letterhead}
                          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: prefersReduced ? 0.25 : 0.48,
                            delay: prefersReduced ? 0 : 0.18,
                            ease: EASE_INK,
                          }}
                        >
                          <div className={styles.letterheadLeft}>
                            <span className={styles.letterFor}>For Divya</span>
                            <motion.span
                              className={styles.letterAccentRule}
                              aria-hidden="true"
                              initial={prefersReduced ? false : { scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{
                                duration: prefersReduced ? 0.2 : 0.48,
                                delay: prefersReduced ? 0 : 0.26,
                                ease: EASE_INK,
                              }}
                            />
                          </div>

                          <div className={styles.letterheadRight}>
                            <span className={styles.letterDateStamp}>01 · 01 · 2027</span>
                            <svg
                              className={styles.letterPostalMark}
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              aria-hidden="true"
                            >
                              <circle
                                cx="12"
                                cy="12"
                                r="9.5"
                                stroke="currentColor"
                                strokeWidth="1"
                                strokeDasharray="2 2.2"
                              />
                              <path
                                d="M12 6.8V17.2M6.8 12H17.2M8.3 8.3L15.7 15.7M15.7 8.3L8.3 15.7"
                                stroke="currentColor"
                                strokeWidth="0.9"
                                strokeLinecap="round"
                              />
                            </svg>
                          </div>
                        </motion.header>

                        <motion.div
                          className={styles.letterheadDivider}
                          aria-hidden="true"
                          initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
                          animate={{ scaleX: 1, opacity: 1 }}
                          transition={{
                            duration: prefersReduced ? 0.2 : 0.46,
                            delay: prefersReduced ? 0 : 0.28,
                            ease: EASE_INK,
                          }}
                        />

                        {hasLetterContent && (
                          <div className={styles.letterBody}>
                            {letterParagraphs.map((para, idx) => (
                              <motion.p
                                key={idx}
                                className={styles.letterParagraph}
                                initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                  duration: prefersReduced ? 0.25 : 0.46,
                                  delay: prefersReduced ? 0 : 0.34 + idx * 0.06,
                                  ease: EASE_INK,
                                }}
                              >
                                {para}
                              </motion.p>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Subtle cotton-white bottom scroll fade — ONLY when overflowing & not at bottom */}
                      {canScroll && (
                        <div
                          className={styles.letterBottomFade}
                          style={{ opacity: atBottom ? 0 : 1 }}
                          aria-hidden="true"
                        />
                      )}
                    </article>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Bottom Quiet Caption / Scene 5 Controls */}
      <footer className={styles.bottomBar}>
        <AnimatePresence mode="wait">
          {(beat === 'box-idle' || beat === 'envelope-idle') && (
            <motion.span
              key={beat === 'box-idle' && boxImpatient ? 'box-impatient' : beat}
              className={styles.quietCaption}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {beat === 'box-idle' && boxImpatient
                ? 'Tap kar do, kaat nahi raha.'
                : 'Tap to open'}
            </motion.span>
          )}

          {isLetterScene && (
            <motion.div
              key="letter-controls"
              className={styles.letterControls}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              transition={{ duration: 0.42, delay: 0.16, ease: EASE_INK }}
            >
              <GlassShimmerButton
                onClick={onContinueToFinale}
                disabled={isTransitioning}
                delay={0}
                duration={0.48}
              >
                <span>Continue</span>
                <span aria-hidden="true">→</span>
              </GlassShimmerButton>

              <button
                type="button"
                className={styles.replayLink}
                onClick={handleReplaySurprise}
              >
                Replay surprise
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </footer>
    </section>
  );
}
