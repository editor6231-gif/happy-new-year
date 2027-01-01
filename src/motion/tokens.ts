import { useCallback, useEffect, useRef, useState } from 'react';

/* ============================================================
   Shared Motion Tokens (One cohesive feel across Scenes 1–6)
   ============================================================ */
export const EASE_EDITORIAL = [0.16, 1, 0.3, 1] as const;
export const EASE_INK = [0.22, 1, 0.36, 1] as const;
export const EASE_SCENE = [0.25, 0.85, 0.25, 1] as const;

export const SPRING_TACTILE = {
  type: 'spring' as const,
  stiffness: 280,
  damping: 30,
  mass: 0.9,
};

export const SPRING_BOX = {
  type: 'spring' as const,
  stiffness: 240,
  damping: 26,
  mass: 1.0,
};

/**
 * Guarded haptic pulse (checks userActivation so Chrome never logs intervention errors).
 */
export function triggerHaptic(ms = 10): void {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  const nav = navigator as Navigator & { userActivation?: { hasBeenActive: boolean } };
  if (nav.userActivation && !nav.userActivation.hasBeenActive) return;
  try {
    navigator.vibrate(ms);
  } catch {
    // ignore unsupported vibration API
  }
}

/**
 * Gate entrance choreography on document.fonts.ready with a 700ms hard fallback
 * and optional short dark breath so animations never finish before Google Fonts load.
 */
export function useFontsReady(prefersReduced: boolean, breathMs = 140): boolean {
  const [ready, setReady] = useState<boolean>(prefersReduced);

  useEffect(() => {
    if (prefersReduced) {
      setReady(true);
      return;
    }

    let cancelled = false;
    let breathTimer: number | null = null;

    const release = () => {
      if (cancelled) return;
      if (breathMs <= 0) {
        setReady(true);
        return;
      }
      breathTimer = window.setTimeout(() => {
        if (!cancelled) setReady(true);
      }, breathMs);
    };

    const hardTimeout = window.setTimeout(release, 700);

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        window.clearTimeout(hardTimeout);
        release();
      });
    }

    return () => {
      cancelled = true;
      window.clearTimeout(hardTimeout);
      if (breathTimer !== null) window.clearTimeout(breathTimer);
    };
  }, [prefersReduced, breathMs]);

  return ready;
}

/**
 * Reliable double-tap / double-click handler for both mobile touch and desktop mouse.
 */
export function useDoubleTap(onDoubleTap: () => void, thresholdMs = 400): () => void {
  const lastTapRef = useRef<number>(0);
  return useCallback(() => {
    const now = Date.now();
    if (now - lastTapRef.current < thresholdMs) {
      lastTapRef.current = 0;
      onDoubleTap();
    } else {
      lastTapRef.current = now;
    }
  }, [onDoubleTap, thresholdMs]);
}
