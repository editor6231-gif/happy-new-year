import { motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import styles from './InkReveal.module.css';

interface InkRevealProps {
  children: ReactNode;
  /** Seconds before sweep begins */
  delay?: number;
  /** Duration of the diagonal feathered ink sweep in seconds */
  duration?: number;
  /** Initial subtle displacement */
  initialX?: number;
  initialY?: number;
  initialScale?: number;
  initialRotate?: number;
  /** Whether to run a single satin light sheen across the letterforms right after reveal */
  sheen?: boolean;
  /** Optional override for sheen start delay in seconds */
  sheenDelay?: number;
  /** Sheen sweep duration in seconds */
  sheenDuration?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * Feathered diagonal calligraphic ink-sweep reveal.
 * Uses CSS mask-position sweep + subtle Framer Motion transform settle
 * with generous negative margin/padding so script loops & descenders never clip.
 */
export function InkReveal({
  children,
  delay = 0,
  duration = 0.95,
  initialX = -14,
  initialY = 8,
  initialScale = 1.03,
  initialRotate = 0,
  sheen = false,
  sheenDelay,
  sheenDuration = 0.85,
  className = '',
  style,
}: InkRevealProps) {
  const prefersReduced = usePrefersReducedMotion();

  if (prefersReduced) {
    return (
      <motion.span
        className={`${styles.inkWrap} ${className}`}
        style={style}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        <span className={styles.inkText}>{children}</span>
      </motion.span>
    );
  }

  const computedSheenDelay = sheenDelay ?? delay + Math.max(0.25, duration - 0.18);

  return (
    <motion.span
      className={`${styles.inkWrap} ${className}`}
      style={style}
      initial={{
        opacity: 0,
        x: initialX,
        y: initialY,
        scale: initialScale,
        rotate: initialRotate,
      }}
      animate={{
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        rotate: 0,
      }}
      transition={{
        opacity: { duration: Math.min(0.45, duration * 0.48), delay, ease: 'easeOut' },
        x: { duration, delay, ease: [0.22, 1, 0.36, 1] },
        y: { duration, delay, ease: [0.22, 1, 0.36, 1] },
        scale: { duration, delay, ease: [0.22, 1, 0.36, 1] },
        rotate: { duration, delay, ease: [0.22, 1, 0.36, 1] },
      }}
    >
      <span
        className={`${styles.inkText} ${styles.inkMasked}`}
        style={{
          animationDelay: `${delay}s`,
          animationDuration: `${duration}s`,
        }}
      >
        {children}
      </span>

      {sheen && (
        <span
          className={styles.sheenOverlay}
          aria-hidden="true"
          style={{
            animationDelay: `${computedSheenDelay}s`,
            animationDuration: `${sheenDuration}s`,
          }}
        >
          {children}
        </span>
      )}
    </motion.span>
  );
}
