import { motion } from 'framer-motion';
import { ArrowRight, Compass, Sparkles, Sun, Trophy } from 'lucide-react';
import { AmbientBackdrop } from '../../components/AmbientBackdrop/AmbientBackdrop';
import { Navigation } from '../../components/Navigation/Navigation';
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton';
import { WishCard, type WishAccent } from '../../components/WishCard/WishCard';
import { content, hasText } from '../../config/content';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import './WishesScene.css';

export type WishKey = 'happiness' | 'adventures' | 'dreams' | 'success';

interface WishesSceneProps {
  flippedCards: Record<WishKey, boolean>;
  revealedCards: Record<WishKey, boolean>;
  onToggleCard: (key: WishKey) => void;
  onUnlockAll: () => void;
  onNext: () => void;
  onBack: () => void;
  onSelectScene: (index: number) => void;
  isTransitioning: boolean;
}

const WISH_ITEMS: Array<{
  key: WishKey;
  orderLabel: string;
  title: string;
  accent: WishAccent;
  icon: typeof Sun;
}> = [
  { key: 'happiness', orderLabel: '01', title: 'Happiness', accent: 'gold', icon: Sun },
  { key: 'adventures', orderLabel: '02', title: 'Adventures', accent: 'pink', icon: Compass },
  { key: 'dreams', orderLabel: '03', title: 'Dreams', accent: 'lavender', icon: Sparkles },
  { key: 'success', orderLabel: '04', title: 'Success', accent: 'cream', icon: Trophy },
];

export function WishesScene({
  flippedCards,
  revealedCards,
  onToggleCard,
  onUnlockAll,
  onNext,
  onBack,
  onSelectScene,
  isTransitioning,
}: WishesSceneProps) {
  const prefersReduced = usePrefersReducedMotion();
  const revealedCount = WISH_ITEMS.filter((item) => revealedCards[item.key]).length;
  const allRevealed = revealedCount === WISH_ITEMS.length;
  const hasRecipient = hasText(content.recipientName);

  return (
    <section className="scene-shell wishes-scene" aria-label="Scene 3: Four Wishes">
      <AmbientBackdrop variant="wishes" />

      <Navigation
        currentIndex={2}
        variant="dark"
        showBack
        onBack={onBack}
        onSelectScene={onSelectScene}
        disabled={isTransitioning}
      />

      <main className="scene-content">
        <div className="wishes-stack">
          <div className="wishes-header-bar">
            <div className="wishes-heading-group">
              <motion.span
                className="eyebrow wishes-eyebrow"
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              >
                Good wishes
              </motion.span>

              <motion.h1
                className="wishes-title"
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.58, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                {hasRecipient ? (
                  <>
                    Four wishes <em>for {content.recipientName}</em>
                  </>
                ) : (
                  <>
                    Four wishes <em>for 2027</em>
                  </>
                )}
              </motion.h1>

              <motion.p
                className="wishes-subtitle"
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 0.24, ease: [0.22, 1, 0.36, 1] }}
              >
                Tap any card to open it, or reveal all four at once.
              </motion.p>
            </div>

            <motion.div
              className="wishes-counter"
              aria-live="polite"
              initial={prefersReduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
            >
              {allRevealed ? 'All 4 revealed' : `${revealedCount} of 4 revealed`}
            </motion.div>
          </div>

          <div className="wishes-grid">
            {WISH_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <motion.div
                  key={item.key}
                  initial={prefersReduced ? false : { opacity: 0, y: 20, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: 0.56,
                    delay: 0.24 + idx * 0.07,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <WishCard
                    orderLabel={item.orderLabel}
                    title={item.title}
                    wishText={content.wishes[item.key]}
                    accent={item.accent}
                    icon={<Icon size={22} strokeWidth={1.6} />}
                    isFlipped={flippedCards[item.key]}
                    isRevealed={revealedCards[item.key]}
                    onToggle={() => onToggleCard(item.key)}
                  />
                </motion.div>
              );
            })}
          </div>

          <motion.div
            className="wishes-actions"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.52, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
          >
            <PrimaryButton
              variant="outline"
              compact
              onClick={onUnlockAll}
              disabled={allRevealed}
            >
              {allRevealed ? 'All open' : 'Unlock all'}
            </PrimaryButton>

            <PrimaryButton
              variant="gold"
              compact
              onClick={onNext}
              disabled={isTransitioning}
              className={allRevealed ? 'anim-next-ready' : ''}
              trailingIcon={<ArrowRight size={14} strokeWidth={1.9} />}
            >
              Next
            </PrimaryButton>
          </motion.div>
        </div>
      </main>

      <footer className="scene-footer">
        <span className="scene-footer-label scene-footer-label--dark">Chapter 03</span>
        <span className="scene-footer-label scene-footer-label--dark">Warm energy for 2027</span>
      </footer>
    </section>
  );
}
