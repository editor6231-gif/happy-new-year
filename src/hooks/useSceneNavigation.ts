import { useCallback, useEffect, useRef, useState } from 'react';
import { SCENES, TOTAL_SCENES, type SceneId } from '../config/scenes';

const TRANSITION_LOCK_MS = 560;

export interface UseSceneNavigationReturn {
  sceneIndex: number;
  direction: 1 | -1;
  isTransitioning: boolean;
  sessionResetKey: number;
  goToScene: (index: number, options?: { replace?: boolean }) => void;
  syncSceneIndex: (index: number) => void;
  goNext: () => void;
  goBack: () => void;
  resetToStart: () => void;
}

function safeReplaceUrlToRoot(state: { sceneIndex: number; sceneId: SceneId }) {
  if (typeof window === 'undefined') return;
  try {
    window.history.replaceState(state, '', '/');
  } catch {
    // ignore restricted history environments
  }
}

export function useSceneNavigation(): UseSceneNavigationReturn {
  // Always initialize strictly at Scene 1 (index 0) on every fresh load / reload
  const [sceneIndex, setSceneIndex] = useState<number>(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);
  const [sessionResetKey, setSessionResetKey] = useState<number>(0);

  const lockTimerRef = useRef<number | null>(null);
  const currentIndexRef = useRef<number>(0);

  useEffect(() => {
    currentIndexRef.current = sceneIndex;
  }, [sceneIndex]);

  const clearLockTimer = useCallback(() => {
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
      lockTimerRef.current = null;
    }
  }, []);

  const scheduleUnlock = useCallback(() => {
    clearLockTimer();
    setIsTransitioning(true);
    lockTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
      lockTimerRef.current = null;
    }, TRANSITION_LOCK_MS);
  }, [clearLockTimer]);

  useEffect(() => clearLockTimer, [clearLockTimer]);

  // Force manual scroll restoration, scroll to top, and strip any stray hash/query/path to "/"
  useEffect(() => {
    if (typeof window === 'undefined') return;

    if ('scrollRestoration' in window.history) {
      try {
        window.history.scrollRestoration = 'manual';
      } catch {
        // ignore if disallowed
      }
    }

    try {
      window.scrollTo(0, 0);
    } catch {
      // ignore
    }

    const first = SCENES[0];
    safeReplaceUrlToRoot({ sceneIndex: first.index, sceneId: first.id });

    // Strip any stray hash added externally without navigating away from the current scene
    const handleHashChange = () => {
      if (window.location.hash) {
        const active = SCENES[currentIndexRef.current] ?? first;
        safeReplaceUrlToRoot({ sceneIndex: active.index, sceneId: active.id });
      }
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Reset cleanly back to Scene 1 (01 / 06) — used on bfcache restore (pageshow)
  const resetToStart = useCallback(() => {
    clearLockTimer();
    setIsTransitioning(false);
    currentIndexRef.current = 0;
    setDirection(-1);
    setSceneIndex(0);
    setSessionResetKey((k) => k + 1);

    if (typeof window !== 'undefined') {
      try {
        window.scrollTo(0, 0);
      } catch {
        // ignore
      }
      const first = SCENES[0];
      safeReplaceUrlToRoot({ sceneIndex: first.index, sceneId: first.id });
    }
  }, [clearLockTimer]);

  // Sync browser Back / Forward buttons within the active session via history.state
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as { sceneIndex?: number; sceneId?: SceneId } | null;
      const targetIndex =
        state && typeof state.sceneIndex === 'number'
          ? Math.max(0, Math.min(TOTAL_SCENES - 1, state.sceneIndex))
          : 0;

      if (targetIndex === currentIndexRef.current) return;
      setDirection(targetIndex > currentIndexRef.current ? 1 : -1);
      setSceneIndex(targetIndex);
      scheduleUnlock();
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [scheduleUnlock]);

  const goToScene = useCallback(
    (rawIndex: number, options?: { replace?: boolean }) => {
      const targetIndex = Math.max(0, Math.min(TOTAL_SCENES - 1, rawIndex));
      if (targetIndex === currentIndexRef.current) return;
      if (lockTimerRef.current !== null) return;

      setDirection(targetIndex > currentIndexRef.current ? 1 : -1);
      setSceneIndex(targetIndex);
      scheduleUnlock();

      const targetMeta = SCENES[targetIndex];
      const nextState = { sceneIndex: targetIndex, sceneId: targetMeta.id };
      // Keep the visible URL clean at "/" so sharing/reloading never jumps straight to Scene 6
      try {
        if (options?.replace) {
          window.history.replaceState(nextState, '', '/');
        } else {
          window.history.pushState(nextState, '', '/');
        }
      } catch {
        // ignore restricted history environments
      }
    },
    [scheduleUnlock],
  );

  const syncSceneIndex = useCallback((rawIndex: number) => {
    const targetIndex = Math.max(0, Math.min(TOTAL_SCENES - 1, rawIndex));
    if (targetIndex === currentIndexRef.current) return;
    currentIndexRef.current = targetIndex;
    setSceneIndex(targetIndex);
    const targetMeta = SCENES[targetIndex];
    safeReplaceUrlToRoot({ sceneIndex: targetIndex, sceneId: targetMeta.id });
  }, []);

  // Clamp forward navigation firmly at the last scene (no loop / no wrap-around)
  const goNext = useCallback(() => {
    const nextIndex = Math.min(currentIndexRef.current + 1, TOTAL_SCENES - 1);
    if (nextIndex === currentIndexRef.current) return;
    goToScene(nextIndex);
  }, [goToScene]);

  const goBack = useCallback(() => {
    const prevIndex = Math.max(currentIndexRef.current - 1, 0);
    if (prevIndex === currentIndexRef.current) return;
    goToScene(prevIndex);
  }, [goToScene]);

  return {
    sceneIndex,
    direction,
    isTransitioning,
    sessionResetKey,
    goToScene,
    syncSceneIndex,
    goNext,
    goBack,
    resetToStart,
  };
}
