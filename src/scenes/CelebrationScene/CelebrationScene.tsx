import { AnimatePresence, motion } from 'framer-motion';
import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import {
  EditorialMaskRise,
  GlassShimmerButton,
  InkReveal,
  LiquidGlassButton,
  SceneTopChrome,
} from '../../components/MotionPrimitives/MotionPrimitives';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { EASE_EDITORIAL, EASE_INK, triggerHaptic, useFontsReady } from '../../motion/tokens';
import styles from './CelebrationScene.module.css';

interface CelebrationSceneProps {
  onBack: () => void;
  onClosedChange?: (closed: boolean) => void;
  onToast?: (message: string) => void;
  isTransitioning: boolean;
}

// Strictly matte pastel palette matching Scene 3 + Soft White (zero gold, zero neon)
const PASTEL_PALETTE = ['#F6CCD6', '#C7DAF7', '#DED3F8', '#C5EADC', '#F8F6FC'] as const;

const YEAR_DIGITS = ['2', '0', '2', '7'] as const;

const MAX_STARBURSTS = 10;
const MAX_CONFETTI = 72;

interface StarburstRay {
  angle: number;
  innerFactor: number;
  maxLen: number;
  width: number;
  color: string;
}

interface RadialStarburst {
  x: number;
  y: number;
  age: number;
  duration: number;
  rays: StarburstRay[];
  baseColor: string;
}

interface ConfettiDash {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  angle: number;
  spin: number;
  flipPhase: number;
  flipSpeed: number;
  swayPhase: number;
  swayAmp: number;
  color: string;
  alpha: number;
  decay: number;
}

interface CelebrationCanvasHandle {
  fireStarburstAt: (normX: number, normY: number, scale?: number, withConfetti?: boolean) => void;
  spawnIdleConfetti: () => void;
  clearAll: () => void;
}

/**
 * Full-viewport minimalist matte pastel starburst & confetti canvas.
 * - Radial hairline starbursts draw cleanly outward from center, linger briefly, and dissolve softly.
 * - Sparse floating matte paper confetti dashes drift gently downward around margins.
 * - DPR capped at 2, auto-sleeps when idle, zero shadowBlur loops.
 */
const CelebrationCanvas = forwardRef<CelebrationCanvasHandle, { disabled: boolean }>(
  function CelebrationCanvas({ disabled }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const burstsRef = useRef<RadialStarburst[]>([]);
    const confettiRef = useRef<ConfettiDash[]>([]);
    const rafRef = useRef<number | null>(null);
    const lastTimeRef = useRef<number>(0);
    const sizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
    const disabledRef = useRef<boolean>(disabled);

    useEffect(() => {
      disabledRef.current = disabled;
    }, [disabled]);

    const stopLoop = useCallback(() => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      lastTimeRef.current = 0;
    }, []);

    const tick = useCallback(
      (now: number) => {
        const canvas = canvasRef.current;
        const ctx = canvas?.getContext('2d');
        if (!canvas || !ctx || disabledRef.current) {
          stopLoop();
          return;
        }

        const rawDtSec = lastTimeRef.current ? (now - lastTimeRef.current) / 1000 : 1 / 60;
        const dtSec = Math.min(rawDtSec, 0.05);
        const dtFrame = dtSec * 60;
        lastTimeRef.current = now;

        const { w, h } = sizeRef.current;
        ctx.clearRect(0, 0, w, h);

        // 1. Minimalist radial hairline starbursts (draw outward, linger, softly dissolve)
        const bursts = burstsRef.current;
        ctx.lineCap = 'round';
        for (let i = bursts.length - 1; i >= 0; i--) {
          const b = bursts[i];
          b.age += dtSec;
          const t = b.age / b.duration;
          if (t >= 1) {
            bursts.splice(i, 1);
            continue;
          }

          // Ease-out radial expansion over first 55%, then soft drift outward
          const expandT = Math.min(1, t / 0.58);
          const eased = 1 - Math.pow(1 - expandT, 3);
          const outerScale = eased + Math.max(0, t - 0.58) * 0.22;
          // Inner tail starts pulling outward after 38% so lines gracefully detach & vanish
          const tailT = Math.max(0, (t - 0.36) / 0.64);
          const tailEased = Math.pow(tailT, 1.8);

          // Opacity envelope: crisp fade-in, quiet linger, smooth fade-out
          let alpha = 0.62;
          if (t < 0.14) {
            alpha *= t / 0.14;
          } else if (t > 0.5) {
            alpha *= Math.max(0, 1 - (t - 0.5) / 0.5);
          }

          // Whisper-soft center dot during opening moment
          if (t < 0.34) {
            const dotAlpha = alpha * (1 - t / 0.34) * 0.72;
            ctx.save();
            ctx.globalAlpha = dotAlpha;
            ctx.fillStyle = b.baseColor;
            ctx.beginPath();
            ctx.arc(b.x, b.y, 1.7 + t * 2.2, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }

          ctx.save();
          ctx.globalAlpha = alpha;
          for (const ray of b.rays) {
            const r0 = ray.maxLen * (ray.innerFactor + tailEased * (1 - ray.innerFactor));
            const r1 = ray.maxLen * Math.max(r0 / ray.maxLen + 0.04, outerScale);
            if (r1 <= r0 + 0.5) continue;
            const cos = Math.cos(ray.angle);
            const sin = Math.sin(ray.angle);
            ctx.strokeStyle = ray.color;
            ctx.lineWidth = ray.width;
            ctx.beginPath();
            ctx.moveTo(b.x + cos * r0, b.y + sin * r0);
            ctx.lineTo(b.x + cos * r1, b.y + sin * r1);
            ctx.stroke();
          }
          ctx.restore();
        }

        // 2. Floating matte paper confetti dashes/rectangles
        const confetti = confettiRef.current;
        for (let i = confetti.length - 1; i >= 0; i--) {
          const c = confetti[i];
          c.swayPhase += 0.036 * dtFrame;
          c.flipPhase += c.flipSpeed * dtFrame;
          c.angle += c.spin * dtFrame;
          c.vx *= Math.pow(0.988, dtFrame);
          c.vy = Math.min(c.vy * Math.pow(0.992, dtFrame) + 0.015 * dtFrame, 1.45);
          c.x += (c.vx + Math.sin(c.swayPhase) * c.swayAmp) * dtFrame;
          c.y += c.vy * dtFrame;
          c.alpha -= c.decay * dtFrame;

          if (c.alpha <= 0.01 || c.y > h + 24) {
            confetti.splice(i, 1);
            continue;
          }

          const scaleY = Math.max(0.2, Math.abs(Math.cos(c.flipPhase)));
          ctx.save();
          ctx.globalAlpha = c.alpha;
          ctx.translate(c.x, c.y);
          ctx.rotate(c.angle);
          ctx.scale(1, scaleY);
          ctx.fillStyle = c.color;
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
          ctx.restore();
        }

        ctx.globalAlpha = 1;

        if (bursts.length > 0 || confetti.length > 0) {
          rafRef.current = window.requestAnimationFrame(tick);
        } else {
          stopLoop();
        }
      },
      [stopLoop],
    );

    const ensureLoop = useCallback(() => {
      if (disabledRef.current || rafRef.current !== null) return;
      lastTimeRef.current = 0;
      rafRef.current = window.requestAnimationFrame(tick);
    }, [tick]);

    const resize = useCallback(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      sizeRef.current = { w, h };
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }, []);

    useEffect(() => {
      resize();
      window.addEventListener('resize', resize, { passive: true });
      return () => {
        window.removeEventListener('resize', resize);
        stopLoop();
      };
    }, [resize, stopLoop]);

    const clearAll = useCallback(() => {
      burstsRef.current = [];
      confettiRef.current = [];
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        ctx.clearRect(0, 0, sizeRef.current.w, sizeRef.current.h);
      }
      stopLoop();
    }, [stopLoop]);

    useEffect(() => {
      if (disabled) {
        clearAll();
      }
    }, [disabled, clearAll]);

    const fireStarburstAt = useCallback(
      (normX: number, normY: number, scale = 1, withConfetti = true) => {
        if (disabledRef.current) return;
        const { w, h } = sizeRef.current;
        if (!w || !h) resize();
        const cx = normX * sizeRef.current.w;
        const cy = normY * sizeRef.current.h;
        const baseColor =
          PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)];

        // Geometric alternating long/short radial hairline rays
        const rayCount = 12 + Math.floor(Math.random() * 5) * 2; // 12, 14, 16, 18, 20
        const rays: StarburstRay[] = [];
        const baseRadius = (46 + Math.random() * 20) * scale;
        const rotOffset = Math.random() * Math.PI * 2;

        for (let i = 0; i < rayCount; i++) {
          const angle = rotOffset + (Math.PI * 2 * i) / rayCount + (Math.random() - 0.5) * 0.04;
          const isMajor = i % 2 === 0;
          const color =
            Math.random() < 0.65
              ? baseColor
              : PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)];
          rays.push({
            angle,
            innerFactor: isMajor ? 0.16 : 0.34,
            maxLen: baseRadius * (isMajor ? 0.92 + Math.random() * 0.18 : 0.56 + Math.random() * 0.14),
            width: isMajor ? 1.15 : 0.85,
            color,
          });
        }

        if (burstsRef.current.length >= MAX_STARBURSTS) burstsRef.current.shift();
        burstsRef.current.push({
          x: cx,
          y: cy,
          age: 0,
          duration: 1.85 + Math.random() * 0.45,
          rays,
          baseColor,
        });

        // Airy matte pastel confetti dashes drifting gently around the burst
        if (withConfetti) {
          const count = Math.round(9 * scale);
          for (let i = 0; i < count; i++) {
            if (confettiRef.current.length >= MAX_CONFETTI) break;
            const angle = Math.random() * Math.PI * 2;
            const speed = 0.45 + Math.random() * 1.15;
            confettiRef.current.push({
              x: cx + Math.cos(angle) * (10 + Math.random() * 18),
              y: cy + Math.sin(angle) * (10 + Math.random() * 16),
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed * 0.5 - 0.25,
              w: 4.5 + Math.random() * 3.8,
              h: 1.6 + Math.random() * 1.4,
              angle: Math.random() * Math.PI * 2,
              spin: (Math.random() - 0.5) * 0.08,
              flipPhase: Math.random() * Math.PI * 2,
              flipSpeed: 0.045 + Math.random() * 0.06,
              swayPhase: Math.random() * Math.PI * 2,
              swayAmp: 0.22 + Math.random() * 0.28,
              color: PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)],
              alpha: 0.48 + Math.random() * 0.22,
              decay: 0.002 + Math.random() * 0.0014,
            });
          }
        }

        ensureLoop();
      },
      [ensureLoop, resize],
    );

    // Gentle living idle confetti dashes drifting along outer margins
    const spawnIdleConfetti = useCallback(() => {
      if (disabledRef.current) return;
      const { w, h } = sizeRef.current;
      if (!w || !h) return;
      if (confettiRef.current.length >= MAX_CONFETTI - 4) return;

      const onLeft = Math.random() < 0.5;
      const normX = onLeft ? 0.06 + Math.random() * 0.16 : 0.78 + Math.random() * 0.16;
      confettiRef.current.push({
        x: normX * w,
        y: -12,
        vx: (Math.random() - 0.5) * 0.25,
        vy: 0.48 + Math.random() * 0.35,
        w: 4 + Math.random() * 3.4,
        h: 1.5 + Math.random() * 1.3,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.045,
        flipPhase: Math.random() * Math.PI * 2,
        flipSpeed: 0.035 + Math.random() * 0.04,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 0.25 + Math.random() * 0.25,
        color: PASTEL_PALETTE[Math.floor(Math.random() * PASTEL_PALETTE.length)],
        alpha: 0.32 + Math.random() * 0.18,
        decay: 0.001 + Math.random() * 0.0008,
      });

      ensureLoop();
    }, [ensureLoop]);

    useImperativeHandle(
      ref,
      () => ({ fireStarburstAt, spawnIdleConfetti, clearAll }),
      [fireStarburstAt, spawnIdleConfetti, clearAll],
    );

    return <canvas ref={canvasRef} className={styles.s6Canvas} aria-hidden="true" />;
  },
);

export function CelebrationScene({
  onBack,
  onClosedChange,
  onToast,
  isTransitioning,
}: CelebrationSceneProps) {
  const prefersReduced = usePrefersReducedMotion();
  const fontsReady = useFontsReady(prefersReduced, 150);
  const [entranceNonce, setEntranceNonce] = useState<number>(0);
  const [isClosing, setIsClosing] = useState<boolean>(false);
  const [isClosed, setIsClosed] = useState<boolean>(false);
  const burstCountRef = useRef<number>(0);

  const canvasRef = useRef<CelebrationCanvasHandle | null>(null);
  const burstTimersRef = useRef<number[]>([]);
  const idleIntervalRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const clearScheduledBursts = useCallback(() => {
    for (const id of burstTimersRef.current) {
      window.clearTimeout(id);
    }
    burstTimersRef.current = [];
  }, []);

  const clearIdleConfetti = useCallback(() => {
    if (idleIntervalRef.current !== null) {
      window.clearInterval(idleIntervalRef.current);
      idleIntervalRef.current = null;
    }
  }, []);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const scheduleBurst = useCallback(
    (delayMs: number, x: number, y: number, scale = 1, withConfetti = true) => {
      const id = window.setTimeout(() => {
        canvasRef.current?.fireStarburstAt(x, y, scale, withConfetti);
      }, delayMs);
      burstTimersRef.current.push(id);
    },
    [],
  );

  // Ensure all timers clear on unmount
  useEffect(() => {
    return () => {
      clearScheduledBursts();
      clearIdleConfetti();
      clearCloseTimer();
    };
  }, [clearScheduledBursts, clearIdleConfetti, clearCloseTimer]);

  // Choreographed entry starbursts + faint living idle confetti (only while open)
  useEffect(() => {
    if (!fontsReady || prefersReduced || isClosing || isClosed) return;

    clearScheduledBursts();
    clearIdleConfetti();

    // 0.00s: subtle hairline starburst opens near upper-left
    scheduleBurst(60, 0.14, 0.16, 0.92, false);
    // ~3.10s–3.50s: 3 staggered pastel starbursts across open margins as "7" settles
    scheduleBurst(3120, 0.85, 0.15, 1.05, true);
    scheduleBurst(3320, 0.14, 0.66, 0.96, true);
    scheduleBurst(3540, 0.85, 0.68, 1.02, true);

    // Sparse faint confetti drift after entrance settles
    const startIdleId = window.setTimeout(() => {
      if (idleIntervalRef.current !== null) return;
      idleIntervalRef.current = window.setInterval(() => {
        canvasRef.current?.spawnIdleConfetti();
      }, 1150);
    }, 3900);
    burstTimersRef.current.push(startIdleId);

    return () => {
      clearScheduledBursts();
      clearIdleConfetti();
    };
  }, [
    fontsReady,
    prefersReduced,
    entranceNonce,
    isClosing,
    isClosed,
    clearScheduledBursts,
    clearIdleConfetti,
    scheduleBurst,
  ]);

  // Double-tap 06 / 06 replays Scene 6's entrance preview (never restarts site)
  const handleReplayScene = useCallback(() => {
    if (isClosing || isClosed) return;
    clearScheduledBursts();
    clearIdleConfetti();
    canvasRef.current?.clearAll();
    setEntranceNonce((n) => n + 1);
  }, [isClosing, isClosed, clearScheduledBursts, clearIdleConfetti]);

  // Fires 3 fresh staggered pastel hairline starbursts + playful escalating toasts
  const handleOneMoreBurst = useCallback(() => {
    if (isClosing || isClosed) return;
    burstCountRef.current += 1;
    const count = burstCountRef.current;

    if (count === 2) {
      onToast?.('Paisa vasool kar rahi hai kya?');
    } else if (count === 4) {
      onToast?.('Bas ab, patakhe khatam hone wale hain.');
    } else if (count === 6) {
      onToast?.('Friendship subscription: still zero cancellation.');
    }

    if (prefersReduced) return;

    const zones = [
      { x: 0.14 + Math.random() * 0.12, y: 0.14 + Math.random() * 0.12 },
      { x: 0.74 + Math.random() * 0.14, y: 0.14 + Math.random() * 0.14 },
      { x: 0.12 + Math.random() * 0.14, y: 0.62 + Math.random() * 0.14 },
      { x: 0.75 + Math.random() * 0.14, y: 0.62 + Math.random() * 0.14 },
    ];
    const startIdx = Math.floor(Math.random() * zones.length);

    for (let i = 0; i < 3; i++) {
      const z = zones[(startIdx + i) % zones.length];
      scheduleBurst(i * 220, z.x, z.y, 0.94 + Math.random() * 0.2, true);
    }
  }, [isClosing, isClosed, onToast, prefersReduced, scheduleBurst]);

  // Clean Close flow: recoil -> safe window.close() -> ~250ms fade to static end screen
  const handleClose = useCallback(() => {
    if (isClosing || isClosed || isTransitioning) return;
    triggerHaptic(10);

    clearScheduledBursts();
    clearIdleConfetti();
    setIsClosing(true);

    try {
      window.close();
    } catch {
      // Safe fallback when browser prevents closing user-opened tabs
    }

    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(
      () => {
        closeTimerRef.current = null;
        canvasRef.current?.clearAll();
        setIsClosed(true);
        onClosedChange?.(true);
      },
      prefersReduced ? 180 : 250,
    );
  }, [
    isClosing,
    isClosed,
    isTransitioning,
    clearScheduledBursts,
    clearIdleConfetti,
    clearCloseTimer,
    onClosedChange,
    prefersReduced,
  ]);

  const animReady = fontsReady;

  return (
    <section
      className={styles.s6Root}
      aria-label={
        isClosed
          ? 'End screen: See you in 2027'
          : 'Scene 6: Happy New Year 2027 Finale'
      }
    >
      {/* Minimalist radial hairline starbursts & floating matte pastel confetti */}
      {!isClosed && (
        <CelebrationCanvas ref={canvasRef} disabled={prefersReduced || isClosing} />
      )}

      <AnimatePresence mode="wait">
        {!isClosed ? (
          <motion.div
            key={`s6-open-${entranceNonce}`}
            className={styles.s6Stage}
            initial={false}
            animate={{ opacity: isClosing ? 0 : 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.2 : 0.42, ease: EASE_INK }}
          >
            <SceneTopChrome
              label="06 / 06"
              showBack
              onBack={onBack}
              onDoubleTapCounter={handleReplayScene}
              backAriaLabel="Back to Scene 5"
              counterAriaLabel="Scene 6 of 6. Double-tap to replay finale entrance."
              disabled={isTransitioning || isClosing}
              active={animReady}
            />

            {/* Centered Main Block */}
            <main className={styles.s6MainBlock}>
              <div className={styles.s6GratitudeGroup}>
                <h1>
                  <EditorialMaskRise
                    delay={0.3}
                    duration={0.7}
                    active={animReady}
                    className={styles.s6ThankYou}
                  >
                    Thank you
                  </EditorialMaskRise>
                </h1>

                <motion.p
                  className={styles.s6FriendLine}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
                  animate={animReady ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
                  transition={{
                    duration: prefersReduced ? 0.25 : 0.57,
                    delay: prefersReduced ? 0 : 0.78,
                    ease: EASE_INK,
                  }}
                >
                  for being such a good friend of mine
                </motion.p>
              </div>

              <div className={styles.s6WishGroup}>
                {animReady ? (
                  <>
                    <div className={styles.s6OnceAgain}>
                      <InkReveal
                        delay={1.15}
                        duration={0.75}
                        initialX={-10}
                        initialY={5}
                        initialScale={1.02}
                      >
                        Once again
                      </InkReveal>
                    </div>

                    <div className={styles.s6WishStack}>
                      <div className={styles.s6WishLine}>
                        <InkReveal
                          delay={1.65}
                          duration={0.8}
                          initialX={-12}
                          initialY={6}
                          initialScale={1.02}
                          sheen
                          sheenDelay={2.7}
                          sheenDuration={0.45}
                        >
                          Happy
                        </InkReveal>
                      </div>
                      <div className={styles.s6WishLine}>
                        <InkReveal
                          delay={2.1}
                          duration={0.85}
                          initialX={-12}
                          initialY={6}
                          initialScale={1.02}
                          initialRotate={-1}
                          sheen
                          sheenDelay={2.78}
                          sheenDuration={0.45}
                        >
                          New Year
                        </InkReveal>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className={styles.s6OnceAgain} style={{ opacity: 0 }}>
                      Once again
                    </div>
                    <div className={styles.s6WishStack} style={{ opacity: 0 }}>
                      <div className={styles.s6WishLine}>Happy</div>
                      <div className={styles.s6WishLine}>New Year</div>
                    </div>
                  </>
                )}

                <div className={styles.s6YearWrap}>
                  {!prefersReduced && animReady && (
                    <span className={styles.s6PulseRingHost} aria-hidden="true">
                      <motion.span
                        className={styles.s6PulseRing}
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 2.6, opacity: [0, 0.3, 0] }}
                        transition={{
                          duration: 0.95,
                          delay: 3.12,
                          ease: EASE_EDITORIAL,
                        }}
                      />
                    </span>
                  )}

                  <div className={styles.s6YearDigits} aria-label="2027">
                    {YEAR_DIGITS.map((digit, idx) => (
                      <EditorialMaskRise
                        key={`${digit}-${idx}`}
                        delay={2.65 + idx * 0.08}
                        duration={0.65}
                        rotate={2}
                        active={animReady}
                      >
                        {digit}
                      </EditorialMaskRise>
                    ))}
                  </div>
                </div>
              </div>
            </main>

            {/* Bottom Actions: pearl Liquid Glass "One more burst" + dark-frosted Liquid Glass "Close" */}
            <footer className={styles.s6Footer}>
              <GlassShimmerButton
                onClick={handleOneMoreBurst}
                disabled={isClosing}
                active={animReady}
                delay={3.3}
                duration={0.56}
                hapticMs={12}
              >
                One more burst
              </GlassShimmerButton>

              <div style={{ marginTop: '10px' }}>
                <LiquidGlassButton
                  variant="dark"
                  onClick={handleClose}
                  disabled={isTransitioning || isClosing}
                  active={animReady}
                  delay={3.42}
                  duration={0.48}
                  hapticMs={10}
                >
                  Close
                </LiquidGlassButton>
              </div>
            </footer>
          </motion.div>
        ) : (
          <motion.main
            key="s6-closed"
            className={styles.s6ClosedStage}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: prefersReduced ? 0.25 : 0.65, ease: EASE_INK }}
          >
            <p className={styles.s6ClosedTitle}>See you in 2027.</p>
            <p className={styles.s6ClosedHelper}>You can close this tab now.</p>
            <p
              className={styles.s6ClosedHelper}
              style={{ marginTop: '10px', opacity: 0.44, fontSize: '0.78rem' }}
            >
              Screenshot bhej dena ki kaisa laga.
            </p>
          </motion.main>
        )}
      </AnimatePresence>
    </section>
  );
}
