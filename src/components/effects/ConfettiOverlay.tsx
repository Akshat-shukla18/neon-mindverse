import { useEffect, useRef } from 'react';
import { onConfetti } from '../../engine/confetti';
import { PALETTES } from '../../data/themes';
import { usePlayer } from '../../store/playerStore';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  vr: number;
  shape: 'rect' | 'circle' | 'star' | 'ribbon';
  gravity: number;
  drag: number;
  tilt: number;
  vtilt: number;
}

const DEFAULT_COLORS = ['#FF2E93', '#00F5FF', '#CCFF00', '#9D00FF', '#FFE600', '#FFFFFF', '#FF6B00'];

export default function ConfettiOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const drawStar = (cx: number, cy: number, r: number) => {
      ctx.beginPath();
      for (let i = 0; i < 5; i++) {
        const a = (i * 4 * Math.PI) / 5 - Math.PI / 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    };

    const tick = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);
      const list = particlesRef.current;

      for (let i = list.length - 1; i >= 0; i--) {
        const p = list[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        p.tilt += p.vtilt;
        p.alpha -= 0.0085;

        if (p.alpha <= 0 || p.y > h + 40) {
          list.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;

        if (p.shape === 'rect') {
          ctx.scale(1, Math.cos(p.tilt));
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
        } else if (p.shape === 'ribbon') {
          ctx.scale(Math.cos(p.tilt), 1);
          ctx.fillRect(-p.size * 0.22, -p.size, p.size * 0.44, p.size * 2.1);
        } else if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          drawStar(0, 0, p.size * 0.72);
        }
        ctx.restore();
      }

      if (list.length > 0) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const spawnBurst = (originX: number, originY: number, count: number, speedMult: number, colors: string[]) => {
      const shapes: Particle['shape'][] = ['rect', 'ribbon', 'circle', 'star'];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.45;
        const speed = (5 + Math.random() * 11) * speedMult;
        particlesRef.current.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - Math.random() * 3,
          size: 7 + Math.random() * 7,
          color: colors[Math.floor(Math.random() * colors.length)],
          alpha: 1,
          rotation: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 0.22,
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          gravity: 0.22 + Math.random() * 0.14,
          drag: 0.985,
          tilt: Math.random() * Math.PI,
          vtilt: 0.08 + Math.random() * 0.16,
        });
      }
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick);
    };

    const unsub = onConfetti((detail) => {
      const pIdx = usePlayer.getState().paletteIndex;
      const pal = PALETTES[pIdx % PALETTES.length];
      const colors = detail.colors || [pal.primary, pal.secondary, pal.accent, pal.highlight, ...DEFAULT_COLORS];
      const w = window.innerWidth;
      const h = window.innerHeight;
      const ox = (detail.originX ?? 0.5) * w;
      const oy = (detail.originY ?? 0.45) * h;

      if (detail.intensity === 'small') {
        spawnBurst(ox, oy, 45, 0.9, colors);
      } else if (detail.intensity === 'grand') {
        spawnBurst(w * 0.5, h * 0.42, 110, 1.35, colors);
        setTimeout(() => spawnBurst(w * 0.2, h * 0.55, 75, 1.15, colors), 180);
        setTimeout(() => spawnBurst(w * 0.8, h * 0.55, 75, 1.15, colors), 320);
        setTimeout(() => spawnBurst(w * 0.5, h * 0.28, 90, 1.2, colors), 520);
      } else {
        // medium — awesome riddle-clear dual cannon!
        spawnBurst(ox, oy, 85, 1.15, colors);
        setTimeout(() => spawnBurst(w * 0.22, h * 0.58, 45, 1.0, colors), 120);
        setTimeout(() => spawnBurst(w * 0.78, h * 0.58, 45, 1.0, colors), 120);
      }
    });

    return () => {
      unsub();
      window.removeEventListener('resize', resize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-50"
      aria-hidden="true"
    />
  );
}
