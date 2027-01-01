import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import skylineBg from '../../assets/skyline-bg.png';
import { Fireworks } from '../../components/Fireworks/Fireworks';
import { Navigation } from '../../components/Navigation/Navigation';
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton';
import { content, hasText } from '../../config/content';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import './FreshBeginningScene.css';

interface FreshBeginningSceneProps {
  onNext: () => void;
  onBack: () => void;
  onSelectScene: (index: number) => void;
  isTransitioning: boolean;
}

export function FreshBeginningScene({
  onNext,
  onBack,
  onSelectScene,
  isTransitioning,
}: FreshBeginningSceneProps) {
  const prefersReduced = usePrefersReducedMotion();
  const hasMessage = hasText(content.freshBeginningMessage);
  const hasRecipient = hasText(content.recipientName);

  return (
    <section className="scene-shell fresh-scene" aria-label="Scene 2: A Fresh Beginning">
      <motion.div
        className="fresh-bg-layer"
        initial={prefersReduced ? false : { opacity: 0, scale: 1.04 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      >
        <img src={skylineBg} alt="" className="fresh-bg-img" decoding="async" />
        <div className="fresh-bg-overlay" />
      </motion.div>

      <Fireworks mode="distant" />

      <Navigation
        currentIndex={1}
        variant="dark"
        showBack
        onBack={onBack}
        onSelectScene={onSelectScene}
        disabled={isTransitioning}
      />

      <main className="scene-content">
        <div className="fresh-split">
          <motion.div
            className="editorial-year fresh-year anim-gold-glow"
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
          >
            2027
          </motion.div>

          <motion.span
            className="fresh-rule"
            aria-hidden="true"
            initial={prefersReduced ? false : { opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          />

          <div className="fresh-copy">
            <motion.span
              className="eyebrow fresh-eyebrow"
              initial={prefersReduced ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.58, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            >
              A fresh beginning
            </motion.span>

            <motion.h1
              className="fresh-headline"
              initial={prefersReduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.68, delay: 0.32, ease: [0.22, 1, 0.36, 1] }}
            >
              New year.
              <br />
              <em>New possibilities.</em>
            </motion.h1>

            {hasMessage && (
              <motion.p
                className="fresh-message"
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.64, delay: 0.44, ease: [0.22, 1, 0.36, 1] }}
              >
                {content.freshBeginningMessage}
              </motion.p>
            )}

            <motion.div
              className="fresh-cta"
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.64, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
            >
              <PrimaryButton
                variant="gold"
                onClick={onNext}
                disabled={isTransitioning}
                trailingIcon={<ArrowRight size={15} strokeWidth={1.9} />}
              >
                Next
              </PrimaryButton>
            </motion.div>
          </div>
        </div>
      </main>

      <footer className="scene-footer">
        <span className="scene-footer-label scene-footer-label--dark">
          {hasRecipient ? `For ${content.recipientName}` : 'Chapter 02'}
        </span>
        <span className="scene-footer-label scene-footer-label--dark">
          Midnight, 2027
        </span>
      </footer>
    </section>
  );
}
