import { useCallback, useEffect, useRef, useState } from 'react';
import { SCENES, TOTAL_SCENES, type SceneId } from '../config/scenes';

const TRANSITION_LOCK_MS = 560;

function readInitialSceneIndex(): number {
  if (typeof window === 'undefined') return 0;
  const hash = window.location.hash.replace(/^#\/?/, '').trim();
  if (!hash) return 0;
  const match = SCENES.find((s) => s.id === hash);
  return match ? match.index : 0;
}

export interface UseSceneNavigationReturn {
  sceneIndex: number;
  direction: 1 | -1;
  isTransitioning: boolean;
  goToScene: (index: number, options?: { replace?: boolean }) => void;
  syncSceneIndex: (index: number) => void;
  goNext: () => void;
  goBack: () => void;
}

export function useSceneNavigation(): UseSceneNavigationReturn {
  const [sceneIndex, setSceneIndex] = useState<number>(() => readInitialSceneIndex());
  const [direction, setDirection] = useState<1 | -1>(1);
  const [isTransitioning, setIsTransitioning] = useState<boolean>(false);

  const lockTimerRef = useRef<number | null>(null);
  const currentIndexRef = useRef<number>(sceneIndex);

  useEffect(() => {
    currentIndexRef.current = sceneIndex;
  }, [sceneIndex]);

  const scheduleUnlock = useCallback(() => {
    if (lockTimerRef.current !== null) {
      window.clearTimeout(lockTimerRef.current);
    }
    setIsTransitioning(true);
    lockTimerRef.current = window.setTimeout(() => {
      setIsTransitioning(false);
      lockTimerRef.current = null;
    }, TRANSITION_LOCK_MS);
  }, []);

  useEffect(() => {
    return () => {
      if (lockTimerRef.current !== null) {
        window.clearTimeout(lockTimerRef.current);
      }
    };
  }, []);

  // Stamp initial history entry cleanly without cluttering history stack
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const initial = SCENES[currentIndexRef.current];
    const hash = `#${initial.id}`;
    window.history.replaceState({ sceneIndex: initial.index, sceneId: initial.id }, '', hash);
  }, []);

  // Sync browser Back / Forward buttons
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as { sceneIndex?: number; sceneId?: SceneId } | null;
      let targetIndex: number;

      if (state && typeof state.sceneIndex === 'number') {
        targetIndex = Math.max(0, Math.min(TOTAL_SCENES - 1, state.sceneIndex));
      } else {
        targetIndex = readInitialSceneIndex();
      }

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
      const nextUrl = `#${targetMeta.id}`;
      if (options?.replace) {
        window.history.replaceState({ sceneIndex: targetIndex, sceneId: targetMeta.id }, '', nextUrl);
      } else {
        window.history.pushState({ sceneIndex: targetIndex, sceneId: targetMeta.id }, '', nextUrl);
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
    window.history.replaceState(
      { sceneIndex: targetIndex, sceneId: targetMeta.id },
      '',
      `#${targetMeta.id}`,
    );
  }, []);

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
    goToScene,
    syncSceneIndex,
    goNext,
    goBack,
  };
}
