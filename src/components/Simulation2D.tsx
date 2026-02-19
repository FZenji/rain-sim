'use client';

import { useRef, useEffect, useCallback } from 'react';
import { useSimulation } from '@/context/SimulationContext';

interface Drop {
  x: number;
  y: number;
  speed: number;
  size: number;
  angle: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  opacity: number;
  speed: number;
}

interface Splash {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  size: number;
}

export default function Simulation2D({ onImpact }: { onImpact?: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { state } = useSimulation();
  const dropsRef = useRef<Drop[]>([]);
  const ripplesRef = useRef<Ripple[]>([]);
  const splashesRef = useRef<Splash[]>([]);
  const animRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const stateRef = useRef(state);

  stateRef.current = state;

  const getSurfaceY = useCallback((h: number) => h * 0.65, []);

  useEffect(() => {
    dropsRef.current = [];
    ripplesRef.current = [];
    splashesRef.current = [];
  }, [state.resetKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const animate = (time: number) => {
      const s = stateRef.current;
      const dt = lastTimeRef.current ? Math.min((time - lastTimeRef.current) / 16.67, 3) : 1;
      lastTimeRef.current = time;

      const w = canvas.getBoundingClientRect().width;
      const h = canvas.getBoundingClientRect().height;
      const surfaceY = getSurfaceY(h);

      ctx.clearRect(0, 0, w, h);

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, surfaceY);
      skyGrad.addColorStop(0, '#0a0e1a');
      skyGrad.addColorStop(1, '#141b2d');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, surfaceY);

      // Liquid body
      const liqGrad = ctx.createLinearGradient(0, surfaceY, 0, h);
      const viscColor = Math.round(30 + s.params.liquidViscosity * 40);
      liqGrad.addColorStop(0, `rgba(30, 80, ${120 + viscColor}, 0.85)`);
      liqGrad.addColorStop(1, `rgba(10, 30, ${60 + viscColor}, 0.95)`);
      ctx.fillStyle = liqGrad;
      ctx.fillRect(0, surfaceY, w, h - surfaceY);

      // Surface shimmer line
      ctx.strokeStyle = 'rgba(100, 180, 255, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x < w; x += 2) {
        const waveY = surfaceY + Math.sin(x * 0.02 + time * 0.002) * 2 + Math.sin(x * 0.05 + time * 0.003) * 1;
        x === 0 ? ctx.moveTo(x, waveY) : ctx.lineTo(x, waveY);
      }
      ctx.stroke();

      if (s.isPlaying) {
        const speed = s.playbackSpeed * dt;
        const { params } = s;
        const angleRad = params.rainAngle * (Math.PI / 180);

        // Calculate horizontal drift over full fall distance to compensate spawn area
        const fallDistance = surfaceY + 50; // total fall from spawn to surface
        const horizontalDrift = Math.abs(Math.tan(angleRad)) * fallDistance;

        // Spawn drops — widen spawn area to compensate for wind angle drift
        const spawnCount = Math.ceil(params.rainDensity * 0.3 * speed);
        for (let i = 0; i < spawnCount; i++) {
          // Extend spawn range so rain always covers the full screen width
          const extraLeft = angleRad > 0 ? horizontalDrift : 0;
          const extraRight = angleRad < 0 ? horizontalDrift : 0;
          const spawnX = -extraLeft + Math.random() * (w + extraLeft + extraRight);

          dropsRef.current.push({
            x: spawnX,
            y: -10 - Math.random() * 40,
            speed: params.dropSpeed * (0.7 + Math.random() * 0.6),
            size: params.dropSize * (0.5 + Math.random() * 0.5),
            angle: angleRad,
          });
        }

        // Update drops
        const drops = dropsRef.current;
        for (let i = drops.length - 1; i >= 0; i--) {
          const d = drops[i];
          d.y += d.speed * speed;
          // Positive angle = wind blowing right, drops drift right
          d.x += Math.tan(d.angle) * d.speed * speed;

          if (d.y >= surfaceY) {
            // Spawn ripple
            const rippleSpeed = 0.5 + (1 - params.liquidViscosity) * 1.5;
            ripplesRef.current.push({
              x: d.x,
              y: surfaceY,
              radius: 0,
              maxRadius: d.size * 8 + params.surfaceTension * 10,
              opacity: 0.7,
              speed: rippleSpeed,
            });

            // Spawn splashes
            const splashCount = Math.floor(2 + d.size * 0.5);
            for (let j = 0; j < splashCount; j++) {
              const ang = Math.PI + Math.random() * Math.PI;
              const spd = 1 + Math.random() * 2 * (1 - params.liquidViscosity);
              splashesRef.current.push({
                x: d.x,
                y: surfaceY,
                vx: Math.cos(ang) * spd,
                vy: -Math.abs(Math.sin(ang)) * spd * 1.5,
                life: 1,
                size: d.size * 0.3,
              });
            }

            if (onImpact && Math.random() < 0.05) onImpact();
            drops.splice(i, 1);
          }
        }

        // Update ripples
        const ripples = ripplesRef.current;
        for (let i = ripples.length - 1; i >= 0; i--) {
          const r = ripples[i];
          r.radius += r.speed * speed;
          r.opacity -= 0.015 * speed;
          if (r.opacity <= 0 || r.radius >= r.maxRadius) {
            ripples.splice(i, 1);
          }
        }

        // Update splashes
        const splashes = splashesRef.current;
        for (let i = splashes.length - 1; i >= 0; i--) {
          const sp = splashes[i];
          sp.x += sp.vx * speed;
          sp.y += sp.vy * speed;
          sp.vy += 0.15 * speed; // gravity
          sp.life -= 0.03 * speed;
          if (sp.life <= 0 || sp.y > surfaceY + 5) {
            splashes.splice(i, 1);
          }
        }
      }

      // Draw drops — elongated along velocity direction, not rotated awkwardly
      for (const d of dropsRef.current) {
        ctx.save();
        ctx.translate(d.x, d.y);
        // Rotate drop to align with its travel direction
        const travelAngle = Math.atan2(1, Math.tan(d.angle)); // direction of fall
        ctx.rotate(d.angle);
        ctx.fillStyle = 'rgba(150, 200, 255, 0.6)';
        ctx.beginPath();
        ctx.ellipse(0, 0, d.size * 0.35, d.size * 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw ripples
      for (const r of ripplesRef.current) {
        ctx.strokeStyle = `rgba(130, 200, 255, ${r.opacity * 0.5})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.radius, r.radius * 0.3, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw splashes
      for (const sp of splashesRef.current) {
        ctx.fillStyle = `rgba(180, 220, 255, ${sp.life * 0.8})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(animRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [state.resetKey, getSurfaceY, onImpact]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ touchAction: 'none' }}
    />
  );
}
