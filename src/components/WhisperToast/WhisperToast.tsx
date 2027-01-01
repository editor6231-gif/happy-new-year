import { AnimatePresence, motion } from 'framer-motion';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { EASE_INK } from '../../motion/tokens';
import styles from './WhisperToast.module.css';

export interface ToastPayload {
  id: number;
  message: string;
}

interface WhisperToastProps {
  toast: ToastPayload | null;
}

/**
 * Ultra-lightweight fixed sibling toast mounted at App root.
 * Strictly outside all scene / preserve-3d DOM trees, pointer-events: none.
 */
export function WhisperToast({ toast }: WhisperToastProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <div className={styles.toastHost} role="status" aria-live="polite" aria-atomic="true">
      <AnimatePresence mode="wait">
        {toast && (
          <motion.div
            key={toast.id}
            className={styles.toastPill}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -5 }}
            transition={{ duration: prefersReduced ? 0.18 : 0.28, ease: EASE_INK }}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
