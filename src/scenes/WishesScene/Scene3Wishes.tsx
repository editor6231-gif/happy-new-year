import { AnimatePresence, motion } from 'framer-motion';
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { createPortal } from 'react-dom';
import {
  LiquidGlassButton,
  SceneTopChrome,
} from '../../components/MotionPrimitives/MotionPrimitives';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { EASE_INK, triggerHaptic } from '../../motion/tokens';
import styles from './Scene3Wishes.module.css';

export type WishKey = 'happiness' | 'adventures' | 'dreams' | 'success';

interface Scene3WishesProps {
  revealedCards: Record<WishKey, boolean>;
  onRevealCard: (key: WishKey) => void;
  onNext: () => void;
  onBack: () => void;
  onSelectScene?: (index: number) => void;
  onToast?: (message: string) => void;
  isTransitioning: boolean;
}

interface WishSpec {
  id: WishKey;
  order: string;
  keyword: string;
  frontBg: string;
  backBg: string;
  ink: string;
  accent: string;
  tiltDeg: number;
  slotClass: string;
  dotClass: string;
  floatDur: string;
  floatDelay: string;
  dots: readonly string[];
}

const WISH_SPECS: readonly WishSpec[] = [
  {
    id: 'happiness',
    order: '01',
    keyword: 'Happiness',
    frontBg: '#F6CCD6',
    backBg: '#FCE8EE',
    ink: '#3D1D2B',
    accent: '#E06D88',
    tiltDeg: -3,
    slotClass: styles.slot01,
    dotClass: styles.dotHappiness,
    floatDur: '5.8s',
    floatDelay: '0s',
    dots: ['#E06D88', '#F6CCD6', '#3D1D2B', '#E06D88', '#F6CCD6'],
  },
  {
    id: 'adventures',
    order: '02',
    keyword: 'Adventures',
    frontBg: '#C7DAF7',
    backBg: '#E6F0FD',
    ink: '#1B2B48',
    accent: '#5E82C4',
    tiltDeg: 2.5,
    slotClass: styles.slot02,
    dotClass: styles.dotAdventures,
    floatDur: '6.6s',
    floatDelay: '-1.5s',
    dots: ['#5E82C4', '#C7DAF7', '#1B2B48', '#5E82C4'],
  },
  {
    id: 'dreams',
    order: '03',
    keyword: 'Dreams',
    frontBg: '#DED3F8',
    backBg: '#EFE9FD',
    ink: '#2D1F52',
    accent: '#846AD1',
    tiltDeg: -2,
    slotClass: styles.slot03,
    dotClass: styles.dotDreams,
    floatDur: '6.1s',
    floatDelay: '-2.9s',
    dots: ['#846AD1', '#DED3F8', '#2D1F52', '#846AD1', '#DED3F8'],
  },
  {
    id: 'success',
    order: '04',
    keyword: 'Success',
    frontBg: '#C5EADC',
    backBg: '#E2F6EE',
    ink: '#16382E',
    accent: '#3F8E77',
    tiltDeg: 3,
    slotClass: styles.slot04,
    dotClass: styles.dotSuccess,
    floatDur: '6.9s',
    floatDelay: '-4.2s',
    dots: ['#3F8E77', '#C5EADC', '#16382E', '#3F8E77'],
  },
] as const;

const STAMP_TOP_BOTTOM_XS = [14, 28, 42, 56, 70, 84, 98, 112, 126, 140, 154];
const STAMP_SIDE_YS = [14, 28, 42, 56, 70, 84, 98, 112, 126, 140, 154, 168, 182, 196];

function CardOrnament({ id, size = 56 }: { id: WishKey; size?: number }) {
  if (id === 'happiness') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M16 40C16 31.163 23.163 24 32 24C40.837 24 48 31.163 48 40"
          stroke="#E06D88"
          strokeWidth="1.35"
          strokeLinecap="round"
        />
        <path
          d="M22 40C22 34.477 26.477 30 32 30C37.523 30 42 34.477 42 40"
          stroke="#3D1D2B"
          strokeWidth="1.15"
          strokeLinecap="round"
          opacity="0.72"
        />
        <path
          d="M32 14V18M19.5 19.5L22.3 22.3M44.5 19.5L41.7 22.3M11 32H15M49 32H53"
          stroke="#E06D88"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <path d="M14 40H50" stroke="#3D1D2B" strokeWidth="1.15" strokeLinecap="round" opacity="0.55" />
      </svg>
    );
  }

  if (id === 'adventures') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <circle cx="32" cy="32" r="18" stroke="#5E82C4" strokeWidth="1.25" strokeDasharray="2.5 3" />
        <path
          d="M18 42C24 38 26 28 34 26C40 24.5 43 20 46 18"
          stroke="#1B2B48"
          strokeWidth="1.3"
          strokeLinecap="round"
          opacity="0.8"
        />
        <path
          d="M32 18L34.5 29.5L46 32L34.5 34.5L32 46L29.5 34.5L18 32L29.5 29.5L32 18Z"
          stroke="#5E82C4"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  if (id === 'dreams') {
    return (
      <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
        <path
          d="M35 16C26.5 16 20 22.5 20 31C20 39.5 26.5 46 35 46C39 46 42.6 44.5 45.3 42C40.1 42.8 35.1 39.2 34.2 33.8C33.3 28.4 37 23.3 42.3 22.4C40.3 18.4 37.8 16 35 16Z"
          stroke="#2D1F52"
          strokeWidth="1.3"
          strokeLinejoin="round"
          opacity="0.82"
        />
        <path
          d="M46 18L47 21L50 22L47 23L46 26L45 23L42 22L45 21L46 18Z"
          stroke="#846AD1"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <circle cx="45" cy="34" r="1.4" fill="#846AD1" />
        <circle cx="24" cy="18" r="1.2" fill="#846AD1" opacity="0.7" />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <path
        d="M16 44L27 29L34 37L44 22"
        stroke="#16382E"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.82"
      />
      <path
        d="M44 13L45.3 16.7L49 18L45.3 19.3L44 23L42.7 19.3L39 18L42.7 16.7L44 13Z"
        stroke="#3F8E77"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path d="M16 48H48" stroke="#3F8E77" strokeWidth="1.2" strokeLinecap="round" opacity="0.65" />
    </svg>
  );
}

function CardSilhouette({
  spec,
  side,
  uidPrefix,
  grainFilterId,
  isExpanded = false,
}: {
  spec: WishSpec;
  side: 'front' | 'back';
  uidPrefix: string;
  grainFilterId: string;
  isExpanded?: boolean;
}) {
  const fill = side === 'front' ? spec.frontBg : spec.backBg;

  if (spec.id === 'happiness') {
    const maskId = `${uidPrefix}-${side}-stamp-mask`;
    return (
      <svg
        className={styles.stickerSvgLayer}
        viewBox="0 0 170 216"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <mask id={maskId}>
            <rect x="5" y="5" width="160" height="206" rx={isExpanded ? 10 : 0} fill="white" />
            {STAMP_TOP_BOTTOM_XS.map((cx) => (
              <g key={`tb-${cx}`}>
                <circle cx={cx} cy="5" r="5" fill="white" />
                <circle cx={cx} cy="211" r="5" fill="white" />
              </g>
            ))}
            {STAMP_SIDE_YS.map((cy) => (
              <g key={`lr-${cy}`}>
                <circle cx="5" cy={cy} r="5" fill="white" />
                <circle cx="165" cy={cy} r="5" fill="white" />
              </g>
            ))}
          </mask>
        </defs>
        <rect x="0" y="0" width="170" height="216" fill={fill} mask={`url(#${maskId})`} />
        <rect
          x="0"
          y="0"
          width="170"
          height="216"
          filter={`url(#${grainFilterId})`}
          opacity="0.55"
          mask={`url(#${maskId})`}
        />
        <rect
          x="13"
          y="13"
          width="144"
          height="190"
          rx="6"
          fill="none"
          stroke={side === 'front' ? 'rgba(61, 29, 43, 0.22)' : 'rgba(61, 29, 43, 0.14)'}
          strokeWidth={isExpanded ? 0.65 : 1}
          strokeDasharray="3 3"
        />
      </svg>
    );
  }

  if (spec.id === 'adventures') {
    const maskId = `${uidPrefix}-${side}-ticket-mask`;
    return (
      <svg
        className={styles.stickerSvgLayer}
        viewBox="0 0 170 216"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <mask id={maskId}>
            <rect x="0" y="0" width="170" height="216" rx="10" fill="white" />
            <circle cx="0" cy="48" r="9" fill="black" />
            <circle cx="170" cy="48" r="9" fill="black" />
          </mask>
        </defs>
        <rect x="0" y="0" width="170" height="216" fill={fill} mask={`url(#${maskId})`} />
        <rect
          x="0"
          y="0"
          width="170"
          height="216"
          filter={`url(#${grainFilterId})`}
          opacity="0.55"
          mask={`url(#${maskId})`}
        />
        <line
          x1="12"
          y1="48"
          x2="158"
          y2="48"
          stroke={side === 'front' ? 'rgba(27, 43, 72, 0.28)' : 'rgba(27, 43, 72, 0.18)'}
          strokeWidth={isExpanded ? 0.7 : 1.1}
          strokeDasharray="3.5 3.5"
        />
        <rect
          x="10"
          y="10"
          width="150"
          height="196"
          rx="6"
          fill="none"
          stroke="rgba(27, 43, 72, 0.13)"
          strokeWidth={isExpanded ? 0.65 : 1}
        />
      </svg>
    );
  }

  if (spec.id === 'dreams') {
    const clipId = `${uidPrefix}-${side}-arch-clip`;
    return (
      <svg
        className={styles.stickerSvgLayer}
        viewBox="0 0 170 216"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <clipPath id={clipId}>
            <path d="M 0 84 A 85 84 0 0 1 170 84 L 170 206 Q 170 216 160 216 L 10 216 Q 0 216 0 206 Z" />
          </clipPath>
        </defs>
        <path
          d="M 0 84 A 85 84 0 0 1 170 84 L 170 206 Q 170 216 160 216 L 10 216 Q 0 216 0 206 Z"
          fill={fill}
        />
        <rect
          x="0"
          y="0"
          width="170"
          height="216"
          filter={`url(#${grainFilterId})`}
          opacity="0.55"
          clipPath={`url(#${clipId})`}
        />
        <path
          d="M 10 85 A 75 74 0 0 1 160 85 L 160 206 L 10 206 Z"
          fill="none"
          stroke={side === 'front' ? 'rgba(45, 31, 82, 0.2)' : 'rgba(45, 31, 82, 0.14)'}
          strokeWidth={isExpanded ? 0.65 : 1}
        />
      </svg>
    );
  }

  const isFront = side === 'front';
  return (
    <>
      <div className={isFront ? styles.mintTagFront : styles.mintTagBack} aria-hidden="true">
        <svg
          className={styles.stickerSvgLayer}
          viewBox="0 0 170 216"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <rect x="0" y="0" width="170" height="216" filter={`url(#${grainFilterId})`} opacity="0.55" />
          <rect
            x="10"
            y="10"
            width="150"
            height="196"
            rx="8"
            fill="none"
            stroke={isFront ? 'rgba(22, 56, 46, 0.16)' : 'rgba(22, 56, 46, 0.12)'}
            strokeWidth={isExpanded ? 0.65 : 1}
          />
        </svg>
      </div>
      <div className={isFront ? styles.mintHoleRingFront : styles.mintHoleRingBack} aria-hidden="true" />
    </>
  );
}

function CardFrontInner({ spec }: { spec: WishSpec }) {
  if (spec.id === 'adventures') {
    return (
      <div className={`${styles.faceContent} ${styles.faceContentTicket}`} style={{ color: spec.ink }}>
        <div className={styles.ticketTopRow}>
          <span className={styles.cardNum}>{spec.order}</span>
          <span className={styles.accentDot} style={{ backgroundColor: spec.accent }} aria-hidden="true" />
        </div>
        <CardOrnament id={spec.id} />
        <span style={{ height: 6 }} aria-hidden="true" />
      </div>
    );
  }

  if (spec.id === 'dreams') {
    return (
      <div className={`${styles.faceContent} ${styles.faceContentArch}`} style={{ color: spec.ink }}>
        <span className={styles.cardNum}>{spec.order}</span>
        <CardOrnament id={spec.id} />
        <span className={styles.accentDot} style={{ backgroundColor: spec.accent }} aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className={styles.faceContent} style={{ color: spec.ink }}>
      <span
        className={`${styles.cardNum} ${spec.id === 'success' ? styles.cardNumEnd : styles.cardNumStart}`}
      >
        {spec.order}
      </span>
      <CardOrnament id={spec.id} />
      <span className={styles.accentDot} style={{ backgroundColor: spec.accent }} aria-hidden="true" />
    </div>
  );
}

interface RectBox {
  top: number;
  left: number;
  width: number;
  height: number;
  rotate: number;
}

export function Scene3Wishes({
  revealedCards,
  onRevealCard,
  onNext,
  onBack,
  onToast,
  isTransitioning,
}: Scene3WishesProps) {
  const prefersReduced = usePrefersReducedMotion();
  const baseUid = useId().replace(/:/g, '');
  const grainFilterId = `${baseUid}-matte-grain`;

  const slotRefs = useRef<Partial<Record<WishKey, HTMLButtonElement | null>>>({});
  const closeTimerRef = useRef<number | null>(null);
  const keyHoldingRef = useRef<WishKey | null>(null);
  const activeIdRef = useRef<WishKey | null>(null);
  const isReleasingRef = useRef<boolean>(false);
  const mountedRef = useRef<boolean>(true);

  const [activeId, setActiveId] = useState<WishKey | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [originRect, setOriginRect] = useState<RectBox | null>(null);
  const [targetRect, setTargetRect] = useState<RectBox | null>(null);
  const [entranceNonce, setEntranceNonce] = useState<number>(0);

  useEffect(() => {
    activeIdRef.current = activeId;
  }, [activeId]);

  const anyRevealed = WISH_SPECS.some((s) => Boolean(revealedCards[s.id]));
  const allRevealed = WISH_SPECS.every((s) => Boolean(revealedCards[s.id]));
  const prevAllRevealedRef = useRef<boolean>(allRevealed);

  // One-time gentle toast when the 4th card is unlocked
  useEffect(() => {
    if (allRevealed && !prevAllRevealedRef.current) {
      onToast?.('Saare 4 mil gaye, ab aage bhi kuch hai.');
    }
    prevAllRevealedRef.current = allRevealed;
  }, [allRevealed, onToast]);

  const clearCloseTimer = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearCloseTimer();
    };
  }, [clearCloseTimer]);

  const releaseCard = useCallback(() => {
    if (!mountedRef.current || !activeIdRef.current || isReleasingRef.current) return;
    isReleasingRef.current = true;
    triggerHaptic(8);
    setIsOpen(false);
    keyHoldingRef.current = null;

    clearCloseTimer();
    closeTimerRef.current = window.setTimeout(
      () => {
        if (!mountedRef.current) return;
        activeIdRef.current = null;
        isReleasingRef.current = false;
        setActiveId(null);
        setOriginRect(null);
        setTargetRect(null);
        closeTimerRef.current = null;
      },
      prefersReduced ? 220 : 480,
    );
  }, [clearCloseTimer, prefersReduced]);

  // Attach native non-passive touch/selection/drag guards directly on each card element
  // so Android Chrome Touch-to-Search & iOS Safari long-press callouts cannot hijack holds.
  useEffect(() => {
    const prevent = (e: Event) => {
      e.preventDefault();
    };

    const attached: HTMLButtonElement[] = [];
    for (const spec of WISH_SPECS) {
      const node = slotRefs.current[spec.id];
      if (!node) continue;
      node.addEventListener('touchstart', prevent, { passive: false });
      node.addEventListener('contextmenu', prevent, { passive: false });
      node.addEventListener('selectstart', prevent, { passive: false });
      node.addEventListener('dragstart', prevent, { passive: false });
      attached.push(node);
    }

    return () => {
      for (const node of attached) {
        node.removeEventListener('touchstart', prevent);
        node.removeEventListener('contextmenu', prevent);
        node.removeEventListener('selectstart', prevent);
        node.removeEventListener('dragstart', prevent);
      }
    };
  }, [entranceNonce]);

  const startHoldCard = useCallback(
    (spec: WishSpec) => {
      if (activeIdRef.current) return;
      const el = slotRefs.current[spec.id];
      if (!el) return;

      // Clear any accidental lingering text selection on press start
      try {
        window.getSelection?.()?.removeAllRanges?.();
      } catch {
        // ignore
      }

      clearCloseTimer();
      triggerHaptic(12);
      onRevealCard(spec.id);

      const r = el.getBoundingClientRect();
      const targetW = Math.min(window.innerWidth * 0.9, 430);
      const targetH = Math.min(window.innerHeight * 0.74, 620);

      setOriginRect({
        top: r.top,
        left: r.left,
        width: r.width,
        height: r.height,
        rotate: spec.tiltDeg,
      });
      setTargetRect({
        top: (window.innerHeight - targetH) / 2,
        left: (window.innerWidth - targetW) / 2,
        width: targetW,
        height: targetH,
        rotate: 0,
      });
      activeIdRef.current = spec.id;
      isReleasingRef.current = false;
      setActiveId(spec.id);
      setIsOpen(true);
    },
    [clearCloseTimer, onRevealCard],
  );

  // Global release safety listeners (pointer/touch/blur/visibilitychange/Escape)
  // so an OS notification or gesture can never leave a card stuck open
  useEffect(() => {
    if (!activeId || !isOpen) return;
    const onGlobalUp = () => releaseCard();
    const onVisibilityChange = () => {
      if (document.hidden) releaseCard();
    };
    const onKeyEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') releaseCard();
    };
    window.addEventListener('pointerup', onGlobalUp);
    window.addEventListener('pointercancel', onGlobalUp);
    window.addEventListener('touchend', onGlobalUp);
    window.addEventListener('touchcancel', onGlobalUp);
    window.addEventListener('blur', onGlobalUp);
    document.addEventListener('visibilitychange', onVisibilityChange);
    window.addEventListener('keydown', onKeyEsc);
    return () => {
      window.removeEventListener('pointerup', onGlobalUp);
      window.removeEventListener('pointercancel', onGlobalUp);
      window.removeEventListener('touchend', onGlobalUp);
      window.removeEventListener('touchcancel', onGlobalUp);
      window.removeEventListener('blur', onGlobalUp);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.removeEventListener('keydown', onKeyEsc);
    };
  }, [activeId, isOpen, releaseCard]);

  const handlePointerDown = (spec: WishSpec, e: ReactPointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unsupported
    }
    startHoldCard(spec);
  };

  const handlePointerRelease = (e: ReactPointerEvent<HTMLButtonElement>) => {
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // ignore
    }
    if (isOpen) releaseCard();
  };

  const handleKeyDown = (spec: WishSpec, e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    if (e.repeat) return;
    e.preventDefault();
    if (!activeId) {
      keyHoldingRef.current = spec.id;
      startHoldCard(spec);
    }
  };

  const handleKeyUp = (spec: WishSpec, e: ReactKeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== ' ' && e.key !== 'Enter') return;
    e.preventDefault();
    if (keyHoldingRef.current === spec.id) {
      keyHoldingRef.current = null;
      releaseCard();
    }
  };

  const handleContextMenu = (e: ReactMouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
  };

  const handleReplayScene = useCallback(() => {
    if (activeId) return;
    setEntranceNonce((n) => n + 1);
  }, [activeId]);

  const activeSpec = activeId ? WISH_SPECS.find((w) => w.id === activeId) ?? null : null;

  return (
    <section className={`scene-shell ${styles.scene}`} aria-label="Scene 3: Four Wishes">
      <div className={styles.topBarWrap}>
        <SceneTopChrome
          label="03 / 06"
          showBack
          onBack={onBack}
          onDoubleTapCounter={handleReplayScene}
          backAriaLabel="Back to Scene 2"
          counterAriaLabel="Scene 3 of 6. Double-tap to replay card deal."
          disabled={isTransitioning}
        />
      </div>

      {/* Shared subtle matte paper grain SVG filter */}
      <svg
        width="0"
        height="0"
        style={{ position: 'absolute', pointerEvents: 'none' }}
        aria-hidden="true"
      >
        <defs>
          <filter id={grainFilterId} x="0%" y="0%" width="100%" height="100%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.85"
              numOctaves="3"
              stitchTiles="stitch"
              result="noise"
            />
            <feColorMatrix
              type="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.08 0"
              in="noise"
            />
          </filter>
        </defs>
      </svg>

      <main className="scene-content">
        <div key={entranceNonce} className={styles.content}>
          {/* Header Copy */}
          <motion.div
            className={styles.header}
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReduced ? 0.25 : 0.48, ease: EASE_INK }}
          >
            <span className={styles.eyebrow}>For you,</span>

            <h1 className={styles.heading}>
              May this <em className={styles.headingYear}>2027</em> be full of…
            </h1>

            <div
              className={`${styles.dots} lg-dark lg-dots-pill`}
              aria-label="Wish discovery progress"
            >
              {WISH_SPECS.map((spec) => {
                const isOpened = Boolean(revealedCards[spec.id]);
                return (
                  <span
                    key={spec.id}
                    className={[styles.dot, spec.dotClass, isOpened ? styles.dotOpened : '']
                      .filter(Boolean)
                      .join(' ')}
                    title={spec.keyword}
                  />
                );
              })}
            </div>
          </motion.div>

          {/* Loose Non-Overlapping 2x2 Tabletop Scatter */}
          <div className={styles.scatter}>
            {WISH_SPECS.map((spec, idx) => {
              const isHiddenSlot = activeId === spec.id;
              const isDimmed = activeId !== null && activeId !== spec.id && isOpen;

              return (
                <motion.div
                  key={spec.id}
                  className={`${styles.cardSlot} ${spec.slotClass}`}
                  initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.94 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{
                    duration: prefersReduced ? 0.25 : 0.54,
                    delay: prefersReduced ? 0 : idx * 0.075,
                    ease: EASE_INK,
                  }}
                >
                  <button
                    ref={(node) => {
                      slotRefs.current[spec.id] = node;
                    }}
                    type="button"
                    onPointerDown={(e) => handlePointerDown(spec, e)}
                    onPointerUp={handlePointerRelease}
                    onPointerCancel={handlePointerRelease}
                    onLostPointerCapture={() => {
                      if (isOpen && activeId === spec.id) releaseCard();
                    }}
                    onKeyDown={(e) => handleKeyDown(spec, e)}
                    onKeyUp={(e) => handleKeyUp(spec, e)}
                    onContextMenu={handleContextMenu}
                    aria-label={`Mystery wish card ${spec.order}. Press and hold to reveal.`}
                    style={
                      {
                        '--sticker-tilt': `${spec.tiltDeg}deg`,
                        '--float-dur': spec.floatDur,
                        '--float-delay': spec.floatDelay,
                      } as CSSProperties
                    }
                    className={[
                      styles.stickerBtn,
                      isHiddenSlot ? styles.stickerHiddenSlot : '',
                      isDimmed ? styles.stickerDimmed : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    <CardSilhouette
                      spec={spec}
                      side="front"
                      uidPrefix={`${baseUid}-slot-${spec.id}`}
                      grainFilterId={grainFilterId}
                    />
                    <CardFrontInner spec={spec} />
                  </button>
                </motion.div>
              );
            })}
          </div>

          {/* Single quiet one-time hint — gently fades out after first reveal */}
          <motion.p
            className={styles.hint}
            aria-hidden={anyRevealed}
            initial={false}
            animate={{ opacity: anyRevealed ? 0 : 1 }}
            transition={{ duration: prefersReduced ? 0.2 : 0.36, ease: EASE_INK }}
          >
            Press &amp; hold a card
          </motion.p>

          {/* Liquid Glass pearl Continue CTA (clickable anytime, subtly elevates when all 4 revealed) */}
          <motion.div
            className={styles.actionsRow}
            initial={false}
            animate={{ opacity: allRevealed ? 1 : 0.88 }}
            transition={{ duration: 0.4, ease: EASE_INK }}
          >
            <LiquidGlassButton
              variant="pearl"
              onClick={onNext}
              disabled={isTransitioning}
              delay={0.38}
              duration={0.5}
            >
              <span>Continue</span>
              <span aria-hidden="true">→</span>
            </LiquidGlassButton>
          </motion.div>
        </div>
      </main>

      {/* Portal Sibling Scrim + 3D Expand/Flip Stage (strictly outside any transform/filter!) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            <AnimatePresence>
              {activeSpec && isOpen && (
                <motion.div
                  key="s3-scrim"
                  className={styles.revealBackdrop}
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: prefersReduced ? 0.2 : 0.36, ease: EASE_INK }}
                />
              )}
            </AnimatePresence>

            {activeSpec && originRect && targetRect && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={`${activeSpec.order}: ${activeSpec.keyword}`}
                className={styles.revealStage}
                initial={{
                  top: originRect.top,
                  left: originRect.left,
                  width: originRect.width,
                  height: originRect.height,
                  rotate: originRect.rotate,
                  opacity: prefersReduced ? 0 : 1,
                }}
                animate={
                  isOpen
                    ? {
                        top: targetRect.top,
                        left: targetRect.left,
                        width: targetRect.width,
                        height: targetRect.height,
                        rotate: targetRect.rotate,
                        opacity: 1,
                      }
                    : {
                        top: originRect.top,
                        left: originRect.left,
                        width: originRect.width,
                        height: originRect.height,
                        rotate: originRect.rotate,
                        opacity: prefersReduced ? 0 : 1,
                      }
                }
                transition={{
                  duration: prefersReduced ? 0.2 : isOpen ? 0.5 : 0.44,
                  ease: EASE_INK,
                }}
              >
                {prefersReduced ? (
                  <div className={styles.revealFace}>
                    <CardSilhouette
                      spec={activeSpec}
                      side="back"
                      uidPrefix={`${baseUid}-exp-${activeSpec.id}`}
                      grainFilterId={grainFilterId}
                      isExpanded
                    />
                    <div
                      className={[
                        styles.expandedBackInner,
                        activeSpec.id === 'adventures' ? styles.expandedBackInnerTicket : '',
                        activeSpec.id === 'dreams' ? styles.expandedBackInnerArch : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      style={{ color: activeSpec.ink }}
                    >
                      <div className={styles.expandedTopMeta}>
                        <span className={styles.expandedNum}>{activeSpec.order}</span>
                        <span
                          className={styles.expandedRule}
                          style={{ backgroundColor: activeSpec.accent }}
                        />
                      </div>
                      <div className={styles.expandedHeroCenter}>
                        <span className={styles.expandedKeyword}>{activeSpec.keyword}</span>
                        <div className={styles.expandedAccentDots} aria-hidden="true">
                          {activeSpec.dots.map((color, i) => (
                            <span
                              key={i}
                              className={styles.expandedDot}
                              style={{ backgroundColor: color }}
                            />
                          ))}
                        </div>
                      </div>
                      <span className={styles.expandedFooterHint}>Release to close</span>
                    </div>
                  </div>
                ) : (
                  <motion.div
                    className={styles.revealFlipper}
                    initial={{ rotateY: 0 }}
                    animate={{ rotateY: isOpen ? 180 : 0 }}
                    transition={{
                      duration: isOpen ? 0.5 : 0.44,
                      ease: EASE_INK,
                    }}
                  >
                    {/* Front Clone (mathematically hidden past 90deg) */}
                    <div className={styles.revealFace} aria-hidden="true">
                      <CardSilhouette
                        spec={activeSpec}
                        side="front"
                        uidPrefix={`${baseUid}-exp-${activeSpec.id}`}
                        grainFilterId={grainFilterId}
                        isExpanded
                      />
                      <CardFrontInner spec={activeSpec} />
                    </div>

                    {/* Expanded Reverse Poster Face — Single Keyword ONLY */}
                    <div className={`${styles.revealFace} ${styles.revealFaceBack}`}>
                      <CardSilhouette
                        spec={activeSpec}
                        side="back"
                        uidPrefix={`${baseUid}-exp-${activeSpec.id}`}
                        grainFilterId={grainFilterId}
                        isExpanded
                      />

                      {/* Ultra-faint oversized corner line-art watermark */}
                      <div className={styles.cornerWatermark} aria-hidden="true">
                        <CardOrnament id={activeSpec.id} size={116} />
                      </div>

                      {/* Subtle diagonal matte paper sheen on settle */}
                      <div className={styles.sheenClip} aria-hidden="true">
                        <motion.span
                          className={styles.sheenBand}
                          initial={{ x: '-125%', opacity: 0 }}
                          animate={
                            isOpen
                              ? { x: '220%', opacity: [0, 0.9, 0] }
                              : { x: '-125%', opacity: 0 }
                          }
                          transition={{
                            duration: 0.72,
                            delay: isOpen ? 0.34 : 0,
                            ease: EASE_INK,
                          }}
                        />
                      </div>

                      <div
                        className={[
                          styles.expandedBackInner,
                          activeSpec.id === 'adventures' ? styles.expandedBackInnerTicket : '',
                          activeSpec.id === 'dreams' ? styles.expandedBackInnerArch : '',
                        ]
                          .filter(Boolean)
                          .join(' ')}
                        style={{ color: activeSpec.ink }}
                      >
                        <motion.div
                          className={styles.expandedTopMeta}
                          initial={{ opacity: 0, y: 8 }}
                          animate={isOpen ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
                          transition={{ duration: 0.32, delay: isOpen ? 0.24 : 0, ease: EASE_INK }}
                        >
                          <span className={styles.expandedNum}>{activeSpec.order}</span>
                          <span
                            className={styles.expandedRule}
                            style={{ backgroundColor: activeSpec.accent }}
                          />
                        </motion.div>

                        <motion.div
                          className={styles.expandedHeroCenter}
                          initial={{ opacity: 0, y: 12, scale: 0.96 }}
                          animate={
                            isOpen
                              ? { opacity: 1, y: 0, scale: 1 }
                              : { opacity: 0, y: 6, scale: 0.98 }
                          }
                          transition={{ duration: 0.38, delay: isOpen ? 0.28 : 0, ease: EASE_INK }}
                        >
                          <span className={styles.expandedKeyword}>{activeSpec.keyword}</span>
                          <div className={styles.expandedAccentDots} aria-hidden="true">
                            {activeSpec.dots.map((color, i) => (
                              <span
                                key={i}
                                className={styles.expandedDot}
                                style={{ backgroundColor: color }}
                              />
                            ))}
                          </div>
                        </motion.div>

                        <motion.span
                          className={styles.expandedFooterHint}
                          initial={{ opacity: 0 }}
                          animate={isOpen ? { opacity: 0.58 } : { opacity: 0 }}
                          transition={{ duration: 0.28, delay: isOpen ? 0.36 : 0 }}
                        >
                          Release to close
                        </motion.span>
                      </div>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}
          </>,
          document.body,
        )}
    </section>
  );
}
