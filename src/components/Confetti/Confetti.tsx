import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface ConfettiPiece {
  x: number;
  y: number;
  w: number;
  h: number;
  vx: number;
  vy: number;
  swayPhase: number;
  swaySpeed: number;
  rot: number;
  vrot: number;
  tilt: number;
  vtilt: number;
  color: string;
  alpha: number;
}

const COLORS = ['#8BD4FF', '#C8B8FF', '#9B85FF', '#FF9DB6', '#F4F8FF'];

export function Confetti() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    if (prefersReduced) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let pieces: ConfettiPiece[] = [];

    const setup = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const count = width < 640 ? 28 : 48;
      pieces = Array.from({ length: count }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        w: 5 + Math.random() * 6,
        h: 2.5 + Math.random() * 3.5,
        vx: (Math.random() - 0.5) * 0.45,
        vy: 0.55 + Math.random() * 0.95,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.015 + Math.random() * 0.02,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 0.055,
        tilt: Math.random() * Math.PI,
        vtilt: 0.03 + Math.random() * 0.05,
        color: COLORS[idx % COLORS.length],
        alpha: 0.35 + Math.random() * 0.38,
      }));
    };

    let last = performance.now();
    const draw = (now: number) => {
      const dt = Math.min((now - last) / 16.667, 2.2);
      last = now;

      ctx.clearRect(0, 0, width, height);

      for (const p of pieces) {
        p.swayPhase += p.swaySpeed * dt;
        p.x += (p.vx + Math.sin(p.swayPhase) * 0.4) * dt;
        p.y += p.vy * dt;
        p.rot += p.vrot * dt;
        p.tilt += p.vtilt * dt;

        if (p.y > height + 16) {
          p.y = -14;
          p.x = Math.random() * width;
        }
        if (p.x < -16) p.x = width + 14;
        if (p.x > width + 16) p.x = -14;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, Math.max(0.25, Math.abs(Math.cos(p.tilt))));
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(draw);
    };

    setup();
    rafId = window.requestAnimationFrame(draw);
    window.addEventListener('resize', setup);

    return () => {
      window.removeEventListener('resize', setup);
      window.cancelAnimationFrame(rafId);
    };
  }, [prefersReduced]);

  if (prefersReduced) return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 8,
      }}
    />
  );
}
