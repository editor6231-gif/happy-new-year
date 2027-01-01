import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { AmbientBackdrop } from '../../components/AmbientBackdrop/AmbientBackdrop';
import { Letter } from '../../components/Letter/Letter';
import { Navigation } from '../../components/Navigation/Navigation';
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import './PersonalNoteScene.css';

interface PersonalNoteSceneProps {
  onNext: () => void;
  onBack: () => void;
  onSelectScene: (index: number) => void;
  isTransitioning: boolean;
}

export function PersonalNoteScene({
  onNext,
  onBack,
  onSelectScene,
  isTransitioning,
}: PersonalNoteSceneProps) {
  const prefersReduced = usePrefersReducedMotion();

  return (
    <section className="scene-shell note-scene" aria-label="Scene 5: The Personal Note">
      <AmbientBackdrop variant="note" />

      <Navigation
        currentIndex={4}
        variant="dark"
        showBack
        onBack={onBack}
        onSelectScene={onSelectScene}
        disabled={isTransitioning}
      />

      <main className="scene-content">
        <div className="note-stack">
          <motion.div
            className="note-heading-group"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          >
            <span className="eyebrow note-eyebrow">Just for you</span>
            <h1 className="note-title">
              A note <em>for the new year</em>
            </h1>
          </motion.div>

          <Letter />

          <motion.div
            className="note-cta-row"
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.72, ease: [0.22, 1, 0.36, 1] }}
          >
            <PrimaryButton
              variant="dark"
              onClick={onNext}
              disabled={isTransitioning}
              trailingIcon={<ArrowRight size={15} strokeWidth={1.9} />}
            >
              One last surprise
            </PrimaryButton>
          </motion.div>
        </div>
      </main>

      <footer className="scene-footer">
        <span className="scene-footer-label scene-footer-label--dark">Chapter 05</span>
        <span className="scene-footer-label scene-footer-label--dark">With warm wishes</span>
      </footer>
    </section>
  );
}
