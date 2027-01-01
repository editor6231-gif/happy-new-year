import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { EASE_SCENE } from '../../motion/tokens';

interface SceneTransitionProps {
  direction: 1 | -1;
  children: ReactNode;
}

/**
 * Unified GPU-safe directional scene transition.
 * Strictly NO filter: blur(...) here — filter flattens Scene 4's CSS preserve-3d prism
 * and causes mobile jank during scene handoffs.
 */
export function SceneTransition({ direction, children }: SceneTransitionProps) {
  const prefersReduced = usePrefersReducedMotion();

  if (prefersReduced) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.22, ease: 'easeOut' } }}
        exit={{ opacity: 0, transition: { duration: 0.16, ease: 'easeIn' } }}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', zIndex: 10 }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: direction > 0 ? 16 : -14,
      }}
      animate={{
        opacity: 1,
        y: 0,
        transition: { duration: 0.4, ease: EASE_SCENE },
      }}
      exit={{
        opacity: 0,
        y: direction > 0 ? -14 : 16,
        transition: { duration: 0.26, ease: EASE_SCENE },
      }}
      style={{
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: 10,
        willChange: 'transform, opacity',
      }}
    >
      {children}
    </motion.div>
  );
}
