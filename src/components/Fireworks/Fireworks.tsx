import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';

interface FireworkRocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  secondaryColor: string;
  size: number;
  trail: Array<{ x: number; y: number }>;
}

interface FireworkSpark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  radius: number;
  color: string;
  gravity: number;
  drag: number;
  twinkle: boolean;
  trail: Array<{ x: number; y: number }>;
}

interface AmbientOrb {
  x: number;
  y: number;
  r: number;
  vy: number;
  phase: number;
  alpha: number;
  color: string;
}

interface FireworksProps {
  mode: 'distant' | 'grand';
  className?: string;
}

const PALETTE = ['#8BD4FF', '#C8B8FF', '#8B72FF', '#FF9DB6', '#F4F8FF'];

export function Fireworks({ mode, className = '' }: FireworksProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let rafId = 0;
    let isDisposed = false;
    let spawnTimer = 0;
    const pendingTimeouts: number[] = [];
    let rockets: FireworkRocket[] = [];
    let sparks: FireworkSpark[] = [];
    let orbs: AmbientOrb[] = [];

    const maxSparks = mode === 'grand' ? 520 : 180;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const orbCount = mode === 'grand' ? (width < 640 ? 22 : 38) : width < 640 ? 10 : 18;
      orbs = Array.from({ length: orbCount }, (_, idx) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * (mode === 'grand' ? 2.4 : 1.6),
        vy: -0.09 - Math.random() * 0.22,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.16 + Math.random() * 0.36,
        color: PALETTE[idx % PALETTE.length],
      }));
    };

    const explodeAt = (x: number, y: number, primary: string, secondary: string, depth: number) => {
      if (sparks.length > maxSparks) return;

      const count = mode === 'grand' ? Math.floor(34 + depth * 22) : Math.floor(18 + depth * 10);
      const speedBase = mode === 'grand' ? 1.8 + depth * 2.1 : 0.95 + depth * 1.1;

      // Primary layered chrysanthemum ring
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.08;
        const speed = speedBase * (0.72 + Math.random() * 0.48);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.011 + Math.random() * 0.008,
          radius: (mode === 'grand' ? 1.4 : 1.0) + depth * 1.2,
          color: primary,
          gravity: 0.028,
          drag: 0.972,
          twinkle: Math.random() > 0.55,
          trail: [],
        });
      }

      // Secondary inner peony ring
      const innerCount = Math.floor(count * 0.45);
      for (let j = 0; j < innerCount; j++) {
        const angle = (Math.PI * 2 * j) / innerCount + Math.random() * 0.12;
        const speed = speedBase * (0.36 + Math.random() * 0.24);
        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 0.96,
          decay: 0.015 + Math.random() * 0.009,
          radius: 1.1 + depth * 0.85,
          color: secondary,
          gravity: 0.02,
          drag: 0.966,
          twinkle: true,
          trail: [],
        });
      }

      // Soft warm core flash
      if (mode === 'grand') {
        sparks.push({
          x,
          y,
          vx: 0,
          vy: 0,
          alpha: 0.65,
          decay: 0.045,
          radius: 18 + depth * 18,
          color: '#FFFDF9',
          gravity: 0,
          drag: 1,
          twinkle: false,
          trail: [],
        });
      }
    };

    const launchRocket = () => {
      const startX = width * (0.1 + Math.random() * 0.8);
      const targetY =
        mode === 'grand'
          ? height * (0.1 + Math.random() * 0.42)
          : height * (0.1 + Math.random() * 0.34);
      const primary = PALETTE[Math.floor(Math.random() * PALETTE.length)];
      const secondary = PALETTE[(PALETTE.indexOf(primary) + 1 + Math.floor(Math.random() * 3)) % PALETTE.length];
      const depth = mode === 'grand' ? 0.5 + Math.random() * 0.65 : 0.4 + Math.random() * 0.5;

      if (mode === 'distant') {
        // Distant bursts bloom quietly right in the night sky
        explodeAt(startX, targetY, primary, secondary, depth);
        return;
      }

      const travelDist = height - targetY;
      const vy = -Math.sqrt(travelDist * 0.055) - 2.6;
      rockets.push({
        x: startX,
        y: height + 10,
        vx: (Math.random() - 0.5) * 1.1,
        vy,
        targetY,
        color: primary,
        secondaryColor: secondary,
        size: depth,
        trail: [],
      });
    };

    const drawStaticReduced = () => {
      ctx.clearRect(0, 0, width, height);
      for (const orb of orbs) {
        ctx.globalAlpha = orb.alpha * 0.7;
        ctx.fillStyle = orb.color;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }
      const spots =
        mode === 'grand'
          ? [
              [0.2, 0.22, '#8BD4FF'],
              [0.78, 0.2, '#FF9DB6'],
              [0.5, 0.14, '#C8B8FF'],
            ]
          : [
              [0.18, 0.24, '#8BD4FF'],
              [0.82, 0.22, '#C8B8FF'],
            ];
      for (const [rx, ry, col] of spots) {
        const cx = width * (rx as number);
        const cy = height * (ry as number);
        for (let i = 0; i < 24; i++) {
          const a = (Math.PI * 2 * i) / 24;
          const dist = 28 + (i % 3) * 18;
          ctx.globalAlpha = 0.52;
          ctx.fillStyle = col as string;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * dist, cy + Math.sin(a) * dist, 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    let lastTime = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 16.667, 2.2);
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // Ambient glowing dust particles
      for (const orb of orbs) {
        orb.y += orb.vy * dt;
        orb.phase += 0.018 * dt;
        if (orb.y < -12) {
          orb.y = height + 12;
          orb.x = Math.random() * width;
        }
        const a = orb.alpha * (0.65 + 0.35 * Math.sin(orb.phase));
        ctx.globalAlpha = a;
        ctx.fillStyle = orb.color;
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orb.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Spawn timer
      spawnTimer -= dt * 16.667;
      if (spawnTimer <= 0) {
        launchRocket();
        if (mode === 'grand' && Math.random() > 0.58) {
          const tid = window.setTimeout(() => {
            if (!isDisposed && rockets.length < 6) launchRocket();
          }, 260);
          pendingTimeouts.push(tid);
        }
        spawnTimer = mode === 'grand' ? 980 + Math.random() * 820 : 1900 + Math.random() * 1400;
      }

      // Update rising rockets
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 9) r.trail.shift();

        r.x += r.vx * dt;
        r.y += r.vy * dt;
        r.vy += 0.045 * dt;

        // Draw rocket trail
        for (let t = 0; t < r.trail.length; t++) {
          const pt = r.trail[t];
          const ratio = (t + 1) / r.trail.length;
          ctx.globalAlpha = ratio * 0.55;
          ctx.fillStyle = r.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, ratio * 2.1, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.globalAlpha = 0.95;
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        if (r.vy >= -0.3 || r.y <= r.targetY) {
          explodeAt(r.x, r.y, r.color, r.secondaryColor, r.size);
          rockets.splice(i, 1);
        }
      }

      // Update sparks with subtle fading tails
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        if (s.gravity > 0) {
          s.trail.push({ x: s.x, y: s.y });
          if (s.trail.length > 5) s.trail.shift();
        }

        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= Math.pow(s.drag, dt);
        s.vy *= Math.pow(s.drag, dt);
        s.vy += s.gravity * dt;
        s.alpha -= s.decay * dt;

        if (s.alpha <= 0.01) {
          sparks.splice(i, 1);
          continue;
        }

        if (s.gravity === 0) {
          // Soft radial bloom flash
          const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius);
          grad.addColorStop(0, 'rgba(244, 248, 255, 0.62)');
          grad.addColorStop(1, 'rgba(139, 114, 255, 0)');
          ctx.globalAlpha = s.alpha * 0.48;
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }

        if (s.trail.length > 1) {
          ctx.strokeStyle = s.color;
          ctx.lineWidth = s.radius * 0.75;
          ctx.lineCap = 'round';
          ctx.globalAlpha = s.alpha * 0.34;
          ctx.beginPath();
          ctx.moveTo(s.trail[0].x, s.trail[0].y);
          for (let t = 1; t < s.trail.length; t++) {
            ctx.lineTo(s.trail[t].x, s.trail[t].y);
          }
          ctx.lineTo(s.x, s.y);
          ctx.stroke();
        }

        const twinkleBoost = s.twinkle && Math.random() > 0.75 ? 0.35 : 1;
        ctx.globalAlpha = Math.max(0, s.alpha * twinkleBoost);
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.radius, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
      rafId = window.requestAnimationFrame(tick);
    };

    resize();
    if (prefersReduced) {
      drawStaticReduced();
    } else {
      // Seed an immediate elegant opening burst
      explodeAt(width * 0.24, height * 0.26, '#8BD4FF', '#C8B8FF', mode === 'grand' ? 0.92 : 0.62);
      if (mode === 'grand') {
        explodeAt(width * 0.76, height * 0.22, '#FF9DB6', '#8B72FF', 0.88);
      }
      spawnTimer = mode === 'grand' ? 550 : 1400;
      rafId = window.requestAnimationFrame(tick);
    }

    window.addEventListener('resize', resize);
    return () => {
      isDisposed = true;
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
      for (const tid of pendingTimeouts) {
        window.clearTimeout(tid);
      }
    };
  }, [mode, prefersReduced]);

  return (
    <canvas
      ref={canvasRef}
      className={className}
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        zIndex: 6,
      }}
    />
  );
}
