import { motion } from 'framer-motion';
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { EASE_INK, triggerHaptic } from '../../motion/tokens';
import '../../styles/liquidGlass.css';

const JELLY_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 18,
  mass: 0.7,
};

/**
 * Runtime progressive-enhancement detection for Chromium SVG backdrop-filter refraction.
 * Strictly avoids Safari/WebKit & Firefox so they keep crisp frosted specular blur cleanly.
 */
function useChromiumRefractionSupport(prefersReduced: boolean): boolean {
  const [supported, setSupported] = useState<boolean>(false);

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined' || typeof CSS === 'undefined') {
      setSupported(false);
      return;
    }

    const ua = navigator.userAgent;
    const isChromium =
      /Chrome|Chromium|Edg\//.test(ua) && !/Safari/.test(ua.replace(/Chrome|Chromium|Edg\//g, ''))
        ? true
        : /Chrome\/\d+/.test(ua) && !/OPR/.test(ua) && !/Firefox/.test(ua);
    const isIOSWebKit = /iP(hone|ad|od)/.test(ua);
    const supportsUrlFilter =
      typeof CSS.supports === 'function' &&
      CSS.supports('backdrop-filter', 'url(#lg-refract) blur(12px)');

    setSupported(!isIOSWebKit && isChromium && supportsUrlFilter);
  }, [prefersReduced]);

  return supported;
}

/**
 * Mount ONCE at App root.
 * Defines the lightweight SVG displacement filter used strictly as a Chromium progressive enhancement.
 */
export function LiquidGlassSvgFilter() {
  return (
    <svg
      width="0"
      height="0"
      aria-hidden="true"
      focusable="false"
      style={{ position: 'absolute', pointerEvents: 'none', overflow: 'hidden' }}
    >
      <defs>
        <filter
          id="lg-refract"
          x="-12%"
          y="-12%"
          width="124%"
          height="124%"
          colorInterpolationFilters="sRGB"
        >
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.014 0.028"
            numOctaves="2"
            seed="7"
            result="noise"
          />
          <feGaussianBlur in="noise" stdDeviation="2.4" result="softNoise" />
          <feDisplacementMap
            in="SourceGraphic"
            in2="softNoise"
            scale="12"
            xChannelSelector="R"
            yChannelSelector="G"
          />
        </filter>
      </defs>
    </svg>
  );
}

interface LiquidGlassButtonProps {
  children: ReactNode;
  onClick: () => void;
  variant?: 'pearl' | 'dark';
  disabled?: boolean;
  delay?: number;
  duration?: number;
  active?: boolean;
  hapticMs?: number;
  className?: string;
  ariaLabel?: string;
}

/**
 * Tactile Liquid Glass button with:
 * - Layered specular liquid rim & inner periwinkle/coral edge dispersion
 * - Chromium-only subtle SVG refraction (clean frosted fallback on Safari/iOS/Firefox)
 * - Touch-reactive diagonal highlight sweep + local radial droplet bloom
 * - Volume-preserving elastic jelly tap recoil (scaleX: 1.04, scaleY: 0.94)
 */
export function LiquidGlassButton({
  children,
  onClick,
  variant = 'pearl',
  disabled = false,
  delay = 0,
  duration = 0.56,
  active = true,
  hapticMs = 10,
  className = '',
  ariaLabel,
}: LiquidGlassButtonProps) {
  const prefersReduced = usePrefersReducedMotion();
  const refractOn = useChromiumRefractionSupport(prefersReduced);

  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [sheenRun, setSheenRun] = useState<number>(0);
  const [dropletRun, setDropletRun] = useState<number>(0);
  const [tapPos, setTapPos] = useState<{ x: string; y: string }>({ x: '50%', y: '50%' });

  const handlePointerDown = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      if (disabled || prefersReduced) return;
      const el = btnRef.current;
      if (el) {
        const rect = el.getBoundingClientRect();
        const xPct = Math.max(0, Math.min(100, ((event.clientX - rect.left) / rect.width) * 100));
        const yPct = Math.max(0, Math.min(100, ((event.clientY - rect.top) / rect.height) * 100));
        setTapPos({ x: `${xPct.toFixed(1)}%`, y: `${yPct.toFixed(1)}%` });
      }
      setDropletRun((n) => n + 1);
      setSheenRun((n) => n + 1);
    },
    [disabled, prefersReduced],
  );

  const handleClick = useCallback(() => {
    if (disabled) return;
    triggerHaptic(hapticMs);
    onClick();
  }, [disabled, hapticMs, onClick]);

  const isPearl = variant === 'pearl';
  const classes = [
    isPearl ? 'lg-pearl' : 'lg-dark lg-dark-btn',
    isPearl && refractOn ? 'lg-refract-on' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <motion.button
      ref={btnRef}
      type="button"
      className={classes}
      style={
        {
          '--lg-x': tapPos.x,
          '--lg-y': tapPos.y,
        } as CSSProperties
      }
      onPointerDown={handlePointerDown}
      onClick={handleClick}
      disabled={disabled}
      aria-label={ariaLabel}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.96 }}
      animate={
        active
          ? { opacity: 1, y: 0, scale: 1 }
          : { opacity: 0, y: 14, scale: 0.96 }
      }
      whileTap={
        prefersReduced || disabled
          ? undefined
          : {
              scaleX: 1.04,
              scaleY: 0.94,
              transition: JELLY_SPRING,
            }
      }
      transition={{
        duration: prefersReduced ? 0.25 : duration,
        delay: prefersReduced ? 0 : delay,
        ease: EASE_INK,
        scaleX: JELLY_SPRING,
        scaleY: JELLY_SPRING,
      }}
    >
      {/* Gentle living idle specular drift on primary pearl button */}
      {isPearl && !prefersReduced && active && (
        <span className="lg-idle-sheen" aria-hidden="true" />
      )}

      {/* Arrival & touch-reactive diagonal curved liquid highlight sweep */}
      {!prefersReduced && active && (
        <motion.span
          key={`sheen-${sheenRun}`}
          className="lg-sheen"
          aria-hidden="true"
          initial={{ x: '-120%', opacity: 0 }}
          animate={{ x: '130%', opacity: [0, 0.95, 0] }}
          transition={{
            duration: 0.78,
            delay: sheenRun === 0 ? delay + 0.34 : 0,
            ease: EASE_INK,
          }}
        />
      )}

      {/* Local radial droplet bloom right where the finger taps */}
      {!prefersReduced && dropletRun > 0 && (
        <motion.span
          key={`drop-${dropletRun}`}
          className="lg-droplet"
          aria-hidden="true"
          initial={{ opacity: 0.92, scale: 0.55 }}
          animate={{ opacity: 0, scale: 1.65 }}
          transition={{ duration: 0.56, ease: EASE_INK }}
        />
      )}

      <span className="lg-label">{children}</span>
    </motion.button>
  );
}
