import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { InkReveal } from '../InkReveal/InkReveal';
import { LiquidGlassButton } from '../LiquidGlass/LiquidGlass';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import {
  EASE_EDITORIAL,
  EASE_INK,
  useDoubleTap,
} from '../../motion/tokens';
import styles from './MotionPrimitives.module.css';

export { InkReveal, LiquidGlassButton };

interface EditorialMaskRiseProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  rotate?: number;
  active?: boolean;
  className?: string;
}

/**
 * Crisp padded baseline mask rise (y: "108%" -> "0%") for editorial serifs & staggered digits.
 */
export function EditorialMaskRise({
  children,
  delay = 0,
  duration = 0.7,
  rotate = 0,
  active = true,
  className = '',
}: EditorialMaskRiseProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <span className={styles.maskClip}>
      <motion.span
        className={`${styles.maskInner} ${className}`}
        initial={prefersReduced ? { opacity: 0 } : { y: '108%', rotate, opacity: 0 }}
        animate={
          active
            ? prefersReduced
              ? { opacity: 1 }
              : { y: '0%', rotate: 0, opacity: 1 }
            : prefersReduced
              ? { opacity: 0 }
              : { y: '108%', rotate, opacity: 0 }
        }
        transition={{
          duration: prefersReduced ? 0.25 : duration,
          delay: prefersReduced ? 0 : delay,
          ease: EASE_EDITORIAL,
        }}
      >
        {children}
      </motion.span>
    </span>
  );
}

interface GlassShimmerButtonProps {
  children: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  delay?: number;
  duration?: number;
  active?: boolean;
  hapticMs?: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * Unified primary CTA delegating to LiquidGlassButton (pearl liquid-glass capsule/rounded button
 * with specular rim, Chromium-only SVG refraction, touch-reactive droplet bloom & jelly recoil).
 */
export function GlassShimmerButton(props: GlassShimmerButtonProps) {
  return <LiquidGlassButton variant="pearl" {...props} />;
}

interface SceneTopChromeProps {
  /** e.g., "01 / 06" */
  label: string;
  showBack?: boolean;
  onBack?: () => void;
  onDoubleTapCounter?: () => void;
  backAriaLabel?: string;
  counterAriaLabel?: string;
  disabled?: boolean;
  active?: boolean;
}

/**
 * Unified plain-text top bar across all 6 scenes (zero pills, zero borders, 44px tap targets).
 * Double-tapping 0X / 06 replays the current scene's entrance on both mobile and desktop.
 */
export function SceneTopChrome({
  label,
  showBack = false,
  onBack,
  onDoubleTapCounter,
  backAriaLabel = 'Go back',
  counterAriaLabel,
  disabled = false,
  active = true,
}: SceneTopChromeProps) {
  const prefersReduced = usePrefersReducedMotion();
  const handleCounterClick = useDoubleTap(() => {
    if (!disabled && onDoubleTapCounter) onDoubleTapCounter();
  });

  return (
    <motion.header
      className={`${styles.topBar} ${!showBack ? styles.topBarRightOnly : ''}`}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -6 }}
      animate={active ? { opacity: 1, y: 0 } : { opacity: 0, y: -6 }}
      transition={{ duration: prefersReduced ? 0.25 : 0.38, ease: EASE_INK }}
    >
      {showBack && onBack && (
        <button
          type="button"
          className={styles.backBtn}
          onClick={onBack}
          disabled={disabled}
          aria-label={backAriaLabel}
        >
          <span aria-hidden="true">←</span>
          <span>Back</span>
        </button>
      )}

      <button
        type="button"
        className={styles.counterBtn}
        onClick={handleCounterClick}
        disabled={disabled}
        title={onDoubleTapCounter ? 'Double-tap to replay scene entrance' : undefined}
        aria-label={
          counterAriaLabel ??
          `${label}${onDoubleTapCounter ? '. Double-tap to replay scene entrance.' : ''}`
        }
      >
        {label}
      </button>
    </motion.header>
  );
}
