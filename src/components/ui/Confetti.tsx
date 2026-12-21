import { useEffect, useRef } from 'react';
import { onConfetti } from '../../lib/celebrate';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  rotation: number;
  vRot: number;
}

const COLORS = ['#818cf8', '#38bdf8', '#34d399', '#fbbf24', '#fb7185', '#c084fc'];

/** Overlay transparente que dispara uma chuva sutil de partículas quando triggerConfetti() é chamado. */
export function ConfettiOverlay() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    const spawn = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;

      const originX = window.innerWidth * 0.5;
      const originY = window.innerHeight * 0.28;

      for (let i = 0; i < 65; i++) {
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
        const speed = 4 + Math.random() * 9;
        particlesRef.current.push({
          x: originX + (Math.random() - 0.5) * 180,
          y: originY + (Math.random() - 0.5) * 40,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 2,
          size: 4 + Math.random() * 5,
          color: COLORS[Math.floor(Math.random() * COLORS.length)],
          alpha: 1,
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
        });
      }

      if (rafRef.current === null) {
        const tick = () => {
          const c = canvasRef.current;
          const g = c?.getContext('2d');
          if (!c || !g) {
            rafRef.current = null;
            return;
          }
          g.clearRect(0, 0, c.width, c.height);
          particlesRef.current = particlesRef.current.filter(p => p.alpha > 0.02 && p.y < c.height + 20);

          for (const p of particlesRef.current) {
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.22; // gravidade suave
            p.vx *= 0.99;
            p.rotation += p.vRot;
            p.alpha *= 0.985;

            g.save();
            g.globalAlpha = p.alpha;
            g.translate(p.x, p.y);
            g.rotate(p.rotation);
            g.fillStyle = p.color;
            g.fillRect(-p.size / 2, -p.size / 4, p.size, p.size * 0.55);
            g.restore();
          }

          if (particlesRef.current.length > 0) {
            rafRef.current = requestAnimationFrame(tick);
          } else {
            g.clearRect(0, 0, c.width, c.height);
            rafRef.current = null;
          }
        };
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const unsub = onConfetti(spawn);
    return () => {
      unsub();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-[100]"
      aria-hidden="true"
    />
  );
}
