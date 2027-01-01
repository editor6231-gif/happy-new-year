import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import welcomeBg from '../../assets/welcome-bg.png';
import { AmbientBackdrop } from '../../components/AmbientBackdrop/AmbientBackdrop';
import { BokehOverlay } from '../../components/BokehOverlay/BokehOverlay';
import { Navigation } from '../../components/Navigation/Navigation';
import { PrimaryButton } from '../../components/PrimaryButton/PrimaryButton';
import { content, hasText } from '../../config/content';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import './WelcomeScene.css';

interface WelcomeSceneProps {
  onNext: () => void;
  onSelectScene: (index: number) => void;
  isTransitioning: boolean;
}

export function WelcomeScene({ onNext, onSelectScene, isTransitioning }: WelcomeSceneProps) {
  const prefersReduced = usePrefersReducedMotion();
  const hasGreeting = hasText(content.welcomeGreeting);
  const hasMessage = hasText(content.welcomeMessage);
  const hasRecipient = hasText(content.recipientName);

  const reveal = (delay: number) =>
    prefersReduced
      ? {}
      : {
          initial: { opacity: 0, y: 16 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.72, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section className="scene-shell welcome-scene" aria-label="Scene 1: The Welcome">
      <AmbientBackdrop />

      <motion.div
        className="welcome-bg-layer"
        initial={prefersReduced ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        aria-hidden="true"
      >
        <img src={welcomeBg} alt="" className="welcome-bg-img" decoding="async" />
        <div className="welcome-bg-veil" />
      </motion.div>

      <BokehOverlay />

      <Navigation
        currentIndex={0}
        variant="dark"
        brandLabel="A little New Year surprise"
        onSelectScene={onSelectScene}
        disabled={isTransitioning}
      />

      <main className="scene-content">
        <div className="welcome-editorial">
          <div className="welcome-left">
            <motion.span className="welcome-kicker glass-pill" {...reveal(0.08)}>
              New Year edition
            </motion.span>

            {hasGreeting && (
              <motion.p className="welcome-personal-greeting" {...reveal(0.18)}>
                {content.welcomeGreeting}
              </motion.p>
            )}

            <motion.h1 className="welcome-title" {...reveal(0.26)}>
              A little surprise
              <br />
              <em>for the year ahead.</em>
            </motion.h1>

            {hasMessage && (
              <motion.p className="welcome-message" {...reveal(0.38)}>
                {content.welcomeMessage}
              </motion.p>
            )}

            <motion.div className="welcome-cta" {...reveal(0.46)}>
              <PrimaryButton
                variant="gold"
                onClick={onNext}
                disabled={isTransitioning}
                trailingIcon={<ArrowRight size={15} strokeWidth={1.9} />}
              >
                Let&apos;s begin
              </PrimaryButton>
            </motion.div>
          </div>

          <motion.div className="welcome-right" {...reveal(0.2)}>
            <span className="editorial-year welcome-year" aria-label="2027">
              2027
            </span>
            <span className="welcome-year-rule" aria-hidden="true" />
            <span className="welcome-year-note">Six quiet chapters</span>
          </motion.div>
        </div>
      </main>

      <footer className="scene-footer">
        <span className="scene-footer-label scene-footer-label--dark">
          {hasRecipient ? `Made for ${content.recipientName}` : 'Winter 2026 — 2027'}
        </span>
        <span className="scene-footer-label scene-footer-label--dark">
          Use arrows or click to move
        </span>
      </footer>
    </section>
  );
}
