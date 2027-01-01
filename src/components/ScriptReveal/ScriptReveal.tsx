import { motion } from 'framer-motion';
import type { CSSProperties, ReactNode } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface ScriptRevealProps {
  children: ReactNode;
  delay?: number;
  duration?: number;
  className?: string;
  style?: CSSProperties;
  /** Subtle whisper-soft atmospheric post-reveal glow that settles cleanly */
  glowColor?: string;
}

/**
 * Smooth calligraphic left-to-right clip-path wipe for flowing script lines.
 * Uses generous negative clip-path inset padding so tall capitals, looped 'W',
 * and descenders like 'y'/'p' are NEVER clipped.
 * GPU-friendly only (transform, opacity, clip-path).
 */
export function ScriptReveal({
  children,
  delay = 0,
  duration = 0.85,
  className = '',
  style,
  glowColor,
}: ScriptRevealProps) {
  const prefersReduced = usePrefersReducedMotion();

  if (prefersReduced) {
    return (
      <motion.span
        className={className}
        style={{ display: 'inline-block', ...style }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
      >
        {children}
      </motion.span>
    );
  }

  const settleShadow = '0 0 0 rgba(0, 0, 0, 0)';
  const softGlow = glowColor ? `0 0 28px ${glowColor}` : undefined;

  return (
    <motion.span
      className={className}
      style={{
        display: 'inline-block',
        willChange: 'clip-path, transform, opacity',
        ...style,
      }}
      initial={{
        clipPath: 'inset(-28% 100% -28% -14%)',
        x: -10,
        opacity: 0,
        ...(softGlow ? { textShadow: settleShadow } : {}),
      }}
      animate={{
        clipPath: 'inset(-28% -14% -28% -14%)',
        x: 0,
        opacity: 1,
        ...(softGlow ? { textShadow: [settleShadow, softGlow, settleShadow] } : {}),
      }}
      transition={{
        clipPath: { duration, delay, ease: [0.19, 1, 0.22, 1] },
        x: { duration: duration * 0.9, delay, ease: [0.19, 1, 0.22, 1] },
        opacity: { duration: Math.min(0.32, duration * 0.4), delay, ease: 'easeOut' },
        ...(softGlow
          ? {
              textShadow: {
                duration: duration + 0.65,
                delay,
                times: [0, 0.55, 1],
                ease: 'easeOut',
              },
            }
          : {}),
      }}
    >
      {children}
    </motion.span>
  );
}
