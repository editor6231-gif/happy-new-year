import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useCallback, useEffect, useRef, useState } from 'react';
import { LiquidGlassSvgFilter } from './components/LiquidGlass/LiquidGlass';
import { SceneTransition } from './components/SceneTransition/SceneTransition';
import { UnifiedBackdrop } from './components/UnifiedBackdrop/UnifiedBackdrop';
import { WhisperToast, type ToastPayload } from './components/WhisperToast/WhisperToast';
import { SCENES } from './config/scenes';
import { useSceneNavigation } from './hooks/useSceneNavigation';
import { triggerHaptic } from './motion/tokens';
import { CelebrationScene } from './scenes/CelebrationScene/CelebrationScene';
import { GiftEnvelopeExperience } from './scenes/GiftScene/GiftEnvelopeExperience';
import { IntroExperience } from './scenes/IntroExperience/IntroExperience';
import { Scene3Wishes, type WishKey } from './scenes/WishesScene/Scene3Wishes';

const INITIAL_WISH_STATE: Record<WishKey, boolean> = {
  happiness: false,
  adventures: false,
  dreams: false,
  success: false,
};

export function App() {
  const {
    sceneIndex,
    direction,
    isTransitioning,
    sessionResetKey,
    goToScene,
    syncSceneIndex,
    goNext,
    goBack,
    resetToStart,
  } = useSceneNavigation();

  const [revealedCards, setRevealedCards] = useState<Record<WishKey, boolean>>(() => ({
    ...INITIAL_WISH_STATE,
  }));
  const [isEnded, setIsEnded] = useState<boolean>(false);
  const [transitionPulseKey, setTransitionPulseKey] = useState<number>(0);
  const [toast, setToast] = useState<ToastPayload | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef<number>(0);
  const prevSceneGroupRef = useRef<string>('');

  const clearToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const showToast = useCallback(
    (message: string) => {
      if (isEnded) return;
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      triggerHaptic(8);
      toastSeqRef.current += 1;
      setToast({ id: toastSeqRef.current, message });
      toastTimerRef.current = window.setTimeout(() => {
        toastTimerRef.current = null;
        setToast(null);
      }, 2400);
    },
    [isEnded],
  );

  // Handle mobile Safari / Chrome / WhatsApp / Instagram bfcache restoration:
  // If an old frozen tab is reopened via pageshow (event.persisted === true),
  // reset cleanly back to Scene 1 (01 / 06) and replay entrance from frame 0.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handlePageShow = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      clearToast();
      setIsEnded(false);
      setRevealedCards({ ...INITIAL_WISH_STATE });
      prevSceneGroupRef.current = '';
      resetToStart();
    };

    window.addEventListener('pageshow', handlePageShow);
    return () => window.removeEventListener('pageshow', handlePageShow);
  }, [clearToast, resetToStart]);

  // Clean up toast timer on unmount
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Trigger a subtle frosted light-sweep veil on major scene handoffs (1->2, 2->3, 3->4, 5->6)
  useEffect(() => {
    const active = SCENES[sceneIndex];
    if (!active) return;
    const groupKey = active.id;
    if (prevSceneGroupRef.current && prevSceneGroupRef.current !== groupKey) {
      setTransitionPulseKey((k) => k + 1);
    }
    prevSceneGroupRef.current = groupKey;
  }, [sceneIndex]);

  // Update mobile browser theme-color to harmonize with matte midnight canvas
  useEffect(() => {
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#17152B');
  }, [sceneIndex]);

  // Subtle keyboard navigation (Left/Right arrows, clamped at ends & locked when Closed)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (isEnded) return;
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;

      if (event.key === 'ArrowRight' && sceneIndex < SCENES.length - 1) {
        goNext();
      } else if (event.key === 'ArrowLeft' && sceneIndex > 0) {
        goBack();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [sceneIndex, goNext, goBack, isEnded]);

  const handleRevealCard = useCallback((key: WishKey) => {
    setRevealedCards((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
  }, []);

  const handleClosedChange = useCallback(
    (closed: boolean) => {
      if (closed) clearToast();
      setIsEnded(closed);
    },
    [clearToast],
  );

  // Ensure keyboard lock only applies while parked on the Closed end screen
  useEffect(() => {
    if (sceneIndex !== SCENES.length - 1 && isEnded) {
      setIsEnded(false);
    }
  }, [sceneIndex, isEnded]);

  const handleSyncGiftStep = useCallback(
    (step: 'gift' | 'personal-note') => {
      syncSceneIndex(step === 'personal-note' ? 4 : 3);
    },
    [syncSceneIndex],
  );

  const handleBackFromGift = useCallback(() => {
    goToScene(2);
  }, [goToScene]);

  const handleContinueToFinale = useCallback(() => {
    goToScene(5);
  }, [goToScene]);

  const handleChangeIntroStep = useCallback(
    (next: 'welcome' | 'fresh-beginning') => {
      syncSceneIndex(next === 'fresh-beginning' ? 1 : 0);
    },
    [syncSceneIndex],
  );

  const handleGoToWishes = useCallback(() => {
    goToScene(2);
  }, [goToScene]);

  const activeScene = SCENES[sceneIndex];
  const isIntro = activeScene.id === 'welcome' || activeScene.id === 'fresh-beginning';
  const isGiftOrNote = activeScene.id === 'gift' || activeScene.id === 'personal-note';
  const transitionKey = isIntro
    ? `intro-${sessionResetKey}`
    : isGiftOrNote
      ? `gift-letter-${sessionResetKey}`
      : `${activeScene.id}-${sessionResetKey}`;

  return (
    <MotionConfig reducedMotion="user">
      <div className="app-shell">
        {/* Lightweight SVG displacement filter (Chromium progressive enhancement only) */}
        <LiquidGlassSvgFilter />

        {/* ONE persistent continuous midnight backdrop across all 6 scenes */}
        <UnifiedBackdrop
          sceneIndex={sceneIndex}
          isEnded={isEnded}
          transitionPulseKey={transitionPulseKey}
        />

        <AnimatePresence mode="wait" initial={false}>
          <SceneTransition key={transitionKey} direction={direction}>
            {isIntro && (
              <IntroExperience
                step={activeScene.id === 'fresh-beginning' ? 'fresh-beginning' : 'welcome'}
                onChangeStep={handleChangeIntroStep}
                onGoToWishes={handleGoToWishes}
                onToast={showToast}
                isTransitioning={isTransitioning}
              />
            )}

            {activeScene.id === 'wishes' && (
              <Scene3Wishes
                revealedCards={revealedCards}
                onRevealCard={handleRevealCard}
                onNext={goNext}
                onBack={goBack}
                onSelectScene={goToScene}
                onToast={showToast}
                isTransitioning={isTransitioning}
              />
            )}

            {isGiftOrNote && (
              <GiftEnvelopeExperience
                initialMode={activeScene.id === 'personal-note' ? 'letter' : 'gift'}
                onBackToWishes={handleBackFromGift}
                onSyncSceneStep={handleSyncGiftStep}
                onContinueToFinale={handleContinueToFinale}
                isTransitioning={isTransitioning}
              />
            )}

            {activeScene.id === 'celebration' && (
              <CelebrationScene
                onBack={goBack}
                onClosedChange={handleClosedChange}
                onToast={showToast}
                isTransitioning={isTransitioning}
              />
            )}
          </SceneTransition>
        </AnimatePresence>

        {/* Lightweight fixed sibling toast (strictly outside scene / 3D trees) */}
        <WhisperToast toast={isEnded ? null : toast} />
      </div>
    </MotionConfig>
  );
}

export default App;
