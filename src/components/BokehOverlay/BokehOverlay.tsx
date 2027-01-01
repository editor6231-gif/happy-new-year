import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface BokehOrb {
  x: number;
  y: number;
  r: number;
  vx: number;
  vy: number;
  alpha: number;
  baseAlpha: number;
  phase: number;
  color: string;
}

interface SparkleDot {
  x: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
}

const BOKEH_COLORS = [
  'rgba(139, 212, 255, 0.3)',
  'rgba(200, 184, 255, 0.28)',
  'rgba(255, 157, 182, 0.22)',
  'rgba(255, 255, 255, 0.28)',
];

export function BokehOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let orbs: BokehOrb[] = [];
    let sparkles: SparkleDot[] = [];

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const orbCount = width < 640 ? 12 : 20;
      orbs = Array.from({ length: orbCount }, (_, idx) => {
        const baseAlpha = 0.16 + Math.random() * 0.28;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          r: 22 + Math.random() * (width < 640 ? 38 : 66),
          vx: (Math.random() - 0.5) * 0.18,
          vy: -0.06 - Math.random() * 0.14,
          alpha: baseAlpha,
          baseAlpha,
          phase: Math.random() * Math.PI * 2,
          color: BOKEH_COLORS[idx % BOKEH_COLORS.length],
        };
      });

      const sparkleCount = width < 640 ? 16 : 28;
      sparkles = Array.from({ length: sparkleCount }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size: 1.5 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2,
        speed: 0.012 + Math.random() * 0.016,
      }));
    };

    let lastTime = performance.now();
    const drawFrame = (time: number) => {
      const dt = Math.min(Math.max((time - lastTime) / 16.667, 0.2), 2.2);
      lastTime = time;
      ctx.clearRect(0, 0, width, height);

      for (const orb of orbs) {
        if (!prefersReduced) {
          orb.x += orb.vx * dt;
          orb.y += orb.vy * dt;
          if (orb.y + orb.r < -20) {
            orb.y = height + orb.r + 12;
            orb.x = Math.random() * width;
          }
          if (orb.x + orb.r < -20) orb.x = width + orb.r;
          if (orb.x - orb.r > width + 20) orb.x = -orb.r;
          orb.alpha = orb.baseAlpha * (0.72 + 0.28 * Math.sin(time * 0.0008 + orb.phase));
        }

        const grad = ctx.createRadialGradient(orb.x, orb.y, 0, orb.x, orb.y, orb.r);
        grad.addColorStop(0, orb.color);
        grad.addColorStop(1, 'rgba(12, 18, 38, 0)');
        ctx.globalAlpha = orb.alpha;
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (const s of sparkles) {
        const twinkle = prefersReduced ? 0.55 : 0.18 + 0.82 * Math.pow((Math.sin(s.phase) + 1) / 2, 2);
        if (!prefersReduced) s.phase += s.speed * dt;

        ctx.globalAlpha = twinkle * 0.62;
        ctx.fillStyle = '#D6EEFF';
        ctx.save();
        ctx.translate(s.x, s.y);
        // Subtle 4-point diamond star
        ctx.beginPath();
        const outer = s.size * 2.1;
        const inner = s.size * 0.48;
        for (let i = 0; i < 8; i++) {
          const rad = (Math.PI / 4) * i;
          const dist = i % 2 === 0 ? outer : inner;
          const px = Math.cos(rad) * dist;
          const py = Math.sin(rad) * dist;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    };

    setup();
    drawFrame(0);

    window.addEventListener('resize', setup);
    return () => {
      window.removeEventListener('resize', setup);
      window.cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 4,
      }}
    />
  );
}
