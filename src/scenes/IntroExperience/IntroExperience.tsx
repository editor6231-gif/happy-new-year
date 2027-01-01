import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import {
  EditorialMaskRise,
  GlassShimmerButton,
  InkReveal,
  SceneTopChrome,
} from '../../components/MotionPrimitives/MotionPrimitives';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { EASE_EDITORIAL, EASE_INK, triggerHaptic, useFontsReady } from '../../motion/tokens';
import styles from './IntroExperience.module.css';

interface IntroExperienceProps {
  /** Which intro scene is active: 'welcome' (01/06) or 'fresh-beginning' (02/06). */
  step: 'welcome' | 'fresh-beginning';
  /** Sync step change with App URL hash / history cleanly without unmounting canvas. */
  onChangeStep: (next: 'welcome' | 'fresh-beginning') => void;
  /** Route straight to Scene 3 (Four Wishes). Used by both "Skip intro" and "Continue →". */
  onGoToWishes: () => void;
  /** Lightweight root WhisperToast trigger for playful micro-reactions. */
  onToast?: (message: string) => void;
  isTransitioning?: boolean;
}

const YEAR_DIGITS = ['2', '0', '2', '7'] as const;

const YEAR_TAP_TOASTS = [
  'Reels kam, life zyada in 2027.',
  '2027 loading… thoda sabr rakh.',
  'Friendship subscription: renewed.',
] as const;

const S2_HAIRLINES = [
  { top: '23%', right: '11%', width: '28px', rot: '-22deg', delay: '0s' },
  { top: '44%', left: '9%', width: '24px', rot: '18deg', delay: '-3.5s' },
  { top: '69%', right: '15%', width: '32px', rot: '-16deg', delay: '-6s' },
];

export function IntroExperience({
  step,
  onChangeStep,
  onGoToWishes,
  onToast,
  isTransitioning = false,
}: IntroExperienceProps) {
  const prefersReduced = usePrefersReducedMotion();
  const fontsReady = useFontsReady(prefersReduced, 160);
  const [replayKey, setReplayKey] = useState<number>(0);
  const [skipDodged, setSkipDodged] = useState<boolean>(false);
  const [skipDodgeRun, setSkipDodgeRun] = useState<number>(0);
  const [yearTapCount, setYearTapCount] = useState<number>(0);

  // Press 'R' on keyboard to replay the active scene sequence from frame 0
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
      if (e.key === 'r' || e.key === 'R') {
        setReplayKey((k) => k + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleOpenScene2 = useCallback(() => {
    if (isTransitioning) return;
    triggerHaptic(10);
    setReplayKey((k) => k + 1);
    onChangeStep('fresh-beginning');
  }, [isTransitioning, onChangeStep]);

  const handleBackToScene1 = useCallback(() => {
    if (isTransitioning) return;
    setReplayKey((k) => k + 1);
    onChangeStep('welcome');
  }, [isTransitioning, onChangeStep]);

  const handleReplayActive = useCallback(() => {
    setReplayKey((k) => k + 1);
  }, []);

  // Scene 1 Easter egg: 1st tap on "Skip intro" dodges playfully; 2nd tap lets her skip
  const handleSkipIntro = useCallback(() => {
    if (isTransitioning) return;
    if (!skipDodged) {
      setSkipDodged(true);
      setSkipDodgeRun((n) => n + 1);
      onToast?.('Itni mehnat se banaya hai, skip nahi chalega.');
      return;
    }
    onToast?.('Fine, itni jaldi hai toh jao.');
    onGoToWishes();
  }, [isTransitioning, skipDodged, onGoToWishes, onToast]);

  // Scene 2 Easter egg: hidden tap on "2027" cycles playful toasts (zero visual change at rest)
  const handleTapYear = useCallback(() => {
    const nextIdx = yearTapCount % YEAR_TAP_TOASTS.length;
    setYearTapCount((c) => c + 1);
    onToast?.(YEAR_TAP_TOASTS[nextIdx]);
  }, [yearTapCount, onToast]);

  const isWelcome = step === 'welcome';

  return (
    <section
      className={styles.s12Root}
      aria-label={isWelcome ? 'Scene 1: Welcome' : 'Scene 2: Happy New Year 2027'}
    >
      {/* Scene 1 subtle spotlight halo behind "Welcome" */}
      {isWelcome && fontsReady && (
        <motion.div
          key={`s1-spot-${replayKey}`}
          className={styles.s1WelcomeSpotlight}
          aria-hidden="true"
          initial={prefersReduced ? { opacity: 0.9 } : { opacity: 0, scale: 0.84 }}
          animate={{ opacity: 0.95, scale: 1.04 }}
          transition={{
            duration: prefersReduced ? 0.25 : 1.1,
            delay: prefersReduced ? 0 : 1.05,
            ease: EASE_INK,
          }}
        />
      )}

      {/* Scene 2: 3 ultra-thin faint hairline light specks drifting subtly */}
      {!prefersReduced && (
        <motion.div
          className={styles.s2HairlinesLayer}
          aria-hidden="true"
          initial={false}
          animate={{ opacity: isWelcome ? 0 : 1 }}
          transition={{ duration: 0.7 }}
        >
          {S2_HAIRLINES.map((hl, idx) => (
            <span
              key={idx}
              className={styles.s2Hairline}
              style={
                {
                  top: hl.top,
                  left: hl.left,
                  right: hl.right,
                  width: hl.width,
                  animationDelay: hl.delay,
                  '--hl-rot': hl.rot,
                } as React.CSSProperties
              }
            />
          ))}
        </motion.div>
      )}

      {/* Wait for Google Fonts + short breath so choreography always plays from frame 0 */}
      {fontsReady && (
        <AnimatePresence mode="wait" initial={false}>
          {isWelcome ? (
            <motion.div
              key={`scene1-${replayKey}`}
              className={styles.s12Layer}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={
                prefersReduced
                  ? { opacity: 0, transition: { duration: 0.22 } }
                  : {
                      opacity: 0,
                      y: -22,
                      scale: 1.05,
                      transition: { duration: 0.5, ease: EASE_INK },
                    }
              }
            >
              <SceneTopChrome
                label="01 / 06"
                onDoubleTapCounter={handleReplayActive}
                counterAriaLabel="Scene 1 of 6. Double-tap to replay intro."
              />

              <main className={styles.s1Main}>
                <div className={styles.s1OpenerBlock}>
                  <InkReveal
                    delay={0.4}
                    duration={0.95}
                    initialX={-12}
                    initialY={6}
                    initialScale={1.02}
                    className={styles.s1OpenerText}
                  >
                    Hey, Divya
                  </InkReveal>
                </div>

                <div className={styles.s1HeroWrap}>
                  <h1 style={{ margin: 0, fontWeight: 400 }}>
                    <span className={styles.s1WelcomeFloat}>
                      <InkReveal
                        delay={1.15}
                        duration={1.35}
                        initialX={-16}
                        initialY={10}
                        initialScale={1.03}
                        initialRotate={-1.2}
                        sheen
                        sheenDelay={2.35}
                        sheenDuration={0.82}
                        className={styles.s1WelcomeText}
                      >
                        Welcome
                      </InkReveal>
                    </span>
                  </h1>
                </div>
              </main>

              <footer className={styles.s12Footer}>
                <GlassShimmerButton
                  onClick={handleOpenScene2}
                  disabled={isTransitioning}
                  delay={2.85}
                  duration={0.68}
                >
                  <span>Open it</span>
                  <span aria-hidden="true">→</span>
                </GlassShimmerButton>

                <motion.button
                  type="button"
                  className={styles.s12SkipLink}
                  onClick={handleSkipIntro}
                  disabled={isTransitioning}
                  initial={{ opacity: 0, x: 0 }}
                  animate={
                    skipDodgeRun > 0 && !prefersReduced
                      ? { opacity: 1, x: [0, 18, -8, 0] }
                      : { opacity: 1, x: 0 }
                  }
                  transition={
                    skipDodgeRun > 0 && !prefersReduced
                      ? {
                          x: { duration: 0.44, times: [0, 0.36, 0.72, 1], ease: EASE_INK },
                          opacity: { duration: 0.2 },
                        }
                      : {
                          duration: prefersReduced ? 0.25 : 0.48,
                          delay: prefersReduced ? 0 : 3.01,
                          ease: 'easeOut',
                        }
                  }
                >
                  Skip intro
                </motion.button>
              </footer>
            </motion.div>
          ) : (
            <motion.div
              key={`scene2-${replayKey}`}
              className={styles.s12Layer}
              initial={prefersReduced ? { opacity: 0 } : { opacity: 1 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.26, ease: 'easeOut' } }}
            >
              <SceneTopChrome
                label="02 / 06"
                showBack
                onBack={handleBackToScene1}
                onDoubleTapCounter={handleReplayActive}
                backAriaLabel="Back to Welcome"
                counterAriaLabel="Scene 2 of 6. Double-tap to replay scene."
                disabled={isTransitioning}
              />

              <main className={styles.s2Main}>
                {/* Reserved exact space for 2027 from frame 0 — zero layout jump */}
                <div className={styles.s2YearSlot}>
                  {!prefersReduced && (
                    <motion.span
                      className={styles.s2PulseRing}
                      aria-hidden="true"
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: [0.5, 2.6], opacity: [0, 0.32, 0] }}
                      transition={{
                        duration: 0.95,
                        delay: 3.18,
                        times: [0, 0.22, 1],
                        ease: EASE_EDITORIAL,
                      }}
                    />
                  )}

                  <motion.button
                    type="button"
                    className={styles.s2YearDigits}
                    onClick={handleTapYear}
                    aria-label="2027"
                    style={{ background: 'transparent', border: 0, padding: 0, cursor: 'pointer' }}
                    whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                    animate={
                      prefersReduced
                        ? undefined
                        : {
                            textShadow: [
                              '0 0 0 rgba(187, 168, 244, 0)',
                              '0 0 24px rgba(187, 168, 244, 0.28)',
                              '0 0 0 rgba(187, 168, 244, 0)',
                            ],
                          }
                    }
                    transition={
                      prefersReduced
                        ? undefined
                        : { duration: 1.05, delay: 3.14, times: [0, 0.38, 1], ease: 'easeOut' }
                    }
                  >
                    {YEAR_DIGITS.map((digit, i) => (
                      <EditorialMaskRise
                        key={i}
                        delay={2.85 + i * 0.09}
                        duration={0.62}
                        rotate={2}
                      >
                        {digit}
                      </EditorialMaskRise>
                    ))}
                  </motion.button>
                </div>

                <p style={{ margin: 0 }}>
                  <InkReveal
                    delay={0.3}
                    duration={0.75}
                    initialX={-12}
                    initialY={6}
                    initialScale={1.02}
                    className={styles.s2RoseScript}
                  >
                    A very, very
                  </InkReveal>
                </p>

                <h1 className={styles.s2HeadlineStack} style={{ margin: 0, fontWeight: 700 }}>
                  <span className={styles.s2HeadlineUnit}>
                    <InkReveal
                      delay={0.95}
                      duration={0.9}
                      initialX={-14}
                      initialY={12}
                      initialScale={1.04}
                      initialRotate={-1}
                      sheen
                      sheenDelay={2.45}
                      sheenDuration={0.72}
                      className={styles.s2HappyLine}
                    >
                      Happy
                    </InkReveal>
                    <InkReveal
                      delay={1.65}
                      duration={1.0}
                      initialX={-14}
                      initialY={10}
                      initialScale={1.03}
                      initialRotate={-0.8}
                      sheen
                      sheenDelay={2.56}
                      sheenDuration={0.74}
                      className={styles.s2NewYearLine}
                    >
                      New Year
                    </InkReveal>
                  </span>
                </h1>
              </main>

              <footer className={styles.s12Footer}>
                <GlassShimmerButton
                  onClick={onGoToWishes}
                  disabled={isTransitioning}
                  delay={3.55}
                  duration={0.6}
                >
                  <span>Continue</span>
                  <span aria-hidden="true">→</span>
                </GlassShimmerButton>
              </footer>
            </motion.div>
          )}
        </AnimatePresence>
      )}
    </section>
  );
}
