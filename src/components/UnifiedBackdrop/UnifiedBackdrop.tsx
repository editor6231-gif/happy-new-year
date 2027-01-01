import { motion } from 'framer-motion';
import { useMemo } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { EASE_INK } from '../../motion/tokens';
import styles from './UnifiedBackdrop.module.css';

interface UnifiedBackdropProps {
  /** Active scene index 0..5 */
  sceneIndex: number;
  /** True once Scene 6 reaches its static Closed curtain-down view */
  isEnded: boolean;
  /** Increments on major scene switches to trigger a subtle light-sweep transition veil */
  transitionPulseKey: number;
}

const MOOD_CLASSES = [
  styles.moodWelcome,
  styles.moodFresh,
  styles.moodWishes,
  styles.moodGift,
  styles.moodLetter,
  styles.moodFinale,
] as const;

/**
 * ONE persistent continuous atmospheric backdrop mounted at App root.
 * Smoothly morphs lighting mood across Scenes 1–6 and halts cleanly when Closed.
 */
export function UnifiedBackdrop({
  sceneIndex,
  isEnded,
  transitionPulseKey,
}: UnifiedBackdropProps) {
  const prefersReduced = usePrefersReducedMotion();

  const motes = useMemo(
    () =>
      Array.from({ length: 15 }, (_, idx) => ({
        left: 5 + ((idx * 43) % 90),
        size: 2.2 + (idx % 4) * 1.35,
        duration: 16 + (idx % 6) * 3.1,
        delay: -(idx * 1.85),
        peak: 0.14 + (idx % 4) * 0.065,
        dx: idx % 2 === 0 ? 15 : -14,
      })),
    [],
  );

  const clampedIndex = Math.max(0, Math.min(5, sceneIndex));
  const progressRatio = (clampedIndex + 1) / 6;

  return (
    <>
      <div className={styles.root} aria-hidden="true">
        {/* Scene-specific mood washes crossfading seamlessly */}
        {MOOD_CLASSES.map((moodClass, idx) => (
          <motion.div
            key={idx}
            className={`${styles.moodWash} ${moodClass}`}
            initial={false}
            animate={{
              opacity: isEnded ? 0 : idx === clampedIndex ? 1 : 0,
              scale: idx === clampedIndex ? 1 : 1.04,
            }}
            transition={{
              duration: prefersReduced ? 0.25 : 0.78,
              ease: EASE_INK,
            }}
          />
        ))}

        {/* 3 drifting ambient orbs (paused & faded out when Closed) */}
        <div
          className={`${styles.orb} ${styles.orbViolet} ${isEnded ? styles.orbPaused : ''}`}
        />
        <div
          className={`${styles.orb} ${styles.orbPeriwinkle} ${isEnded ? styles.orbPaused : ''}`}
        />
        <div
          className={`${styles.orb} ${styles.orbBlush} ${isEnded ? styles.orbPaused : ''}`}
        />

        {/* 2 soft translucent liquid caustic light bands behind the lower CTA button zone */}
        <div
          className={`${styles.causticRibbon} ${styles.causticA} ${isEnded ? styles.causticPaused : ''}`}
        />
        <div
          className={`${styles.causticRibbon} ${styles.causticB} ${isEnded ? styles.causticPaused : ''}`}
        />

        {/* Subtle uncoated grain overlay */}
        {!isEnded && <div className={styles.grain} />}

        {/* Lightweight floating bokeh motes (unmounted in Closed state & reduced motion) */}
        {!isEnded && !prefersReduced && (
          <div className={styles.motesLayer}>
            {motes.map((m, idx) => (
              <span
                key={idx}
                className={styles.mote}
                style={
                  {
                    left: `${m.left}%`,
                    width: `${m.size}px`,
                    height: `${m.size}px`,
                    animationDuration: `${m.duration}s`,
                    animationDelay: `${m.delay}s`,
                    '--mote-peak': m.peak,
                    '--mote-dx': `${m.dx}px`,
                  } as React.CSSProperties
                }
              />
            ))}
          </div>
        )}
      </div>

      {/* Whisper-thin 1.5px top hairline progress bar (fades out cleanly when Closed) */}
      <motion.div
        className={styles.progressTrack}
        aria-hidden="true"
        initial={false}
        animate={{ opacity: isEnded ? 0 : 1 }}
        transition={{ duration: prefersReduced ? 0.2 : 0.4 }}
      >
        <motion.div
          className={styles.progressFill}
          initial={false}
          animate={{ scaleX: progressRatio }}
          transition={{ duration: prefersReduced ? 0.2 : 0.56, ease: EASE_INK }}
        />
      </motion.div>

      {/* Lightweight 0.45s curved liquid-light sweep veil on scene handoffs (<= 0.08 opacity) */}
      {!prefersReduced && !isEnded && transitionPulseKey > 0 && (
        <motion.div
          key={transitionPulseKey}
          className={styles.transitionVeil}
          aria-hidden="true"
          initial={{ x: '-105%', opacity: 0 }}
          animate={{ x: '105%', opacity: [0, 1, 0] }}
          transition={{ duration: 0.45, ease: EASE_INK }}
        />
      )}
    </>
  );
}
