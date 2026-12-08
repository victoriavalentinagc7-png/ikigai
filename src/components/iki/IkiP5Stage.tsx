'use client';

import React, { useEffect, useRef } from 'react';
import type p5Type from 'p5';

interface IkiP5StageProps {
  accentColor?: string;
  className?: string;
}

interface StageParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  vAngle: number;
  color: string;
  kind: 'sparkle' | 'dot' | 'ring';
}

const PALETTE_COLORS = ['#F48FB1', '#FF4D8D', '#3A86FF', '#FF8A5B', '#A9BCD0'];

/**
 * Escenario interactivo con p5.js para el Hero de IKIGAI.
 * Genera destellos K-pop, puntos pastel y ondas reactivas al toque o movimiento del cursor.
 */
export function IkiP5Stage({
  accentColor = '#FF4D8D',
  className = '',
}: IkiP5StageProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const accentRef = useRef(accentColor);

  useEffect(() => {
    accentRef.current = accentColor;
  }, [accentColor]);

  useEffect(() => {
    let isCancelled = false;
    let instance: p5Type | null = null;

    async function mountSketch() {
      const p5Module = await import('p5');
      if (isCancelled || !containerRef.current) return;

      const P5 = p5Module.default;

      const sketch = (p: p5Type) => {
        const particles: StageParticle[] = [];
        const ripples: { x: number; y: number; r: number; alpha: number; color: string }[] = [];

        const spawnParticle = (x?: number, y?: number, burst = false) => {
          const w = p.width || 360;
          const h = p.height || 260;
          const colors = [accentRef.current, ...PALETTE_COLORS];
          const chosen = colors[Math.floor(p.random(colors.length))];
          const kinds: StageParticle['kind'][] = ['sparkle', 'dot', 'ring'];

          particles.push({
            x: x ?? p.random(w),
            y: y ?? p.random(h),
            vx: burst ? p.random(-1.8, 1.8) : p.random(-0.45, 0.45),
            vy: burst ? p.random(-2.2, 0.8) : p.random(-0.7, -0.15),
            size: burst ? p.random(5, 11) : p.random(4, 10),
            angle: p.random(p.TWO_PI),
            vAngle: p.random(-0.04, 0.04),
            color: chosen,
            kind: kinds[Math.floor(p.random(kinds.length))],
          });
        };

        const drawFourPointStar = (x: number, y: number, radius: number, rot: number) => {
          p.push();
          p.translate(x, y);
          p.rotate(rot);
          p.beginShape();
          for (let i = 0; i < 8; i++) {
            const r = i % 2 === 0 ? radius : radius * 0.34;
            const a = (p.PI / 4) * i;
            p.vertex(Math.cos(a) * r, Math.sin(a) * r);
          }
          p.endShape(p.CLOSE);
          p.pop();
        };

        p.setup = () => {
          const el = containerRef.current;
          const w = el ? el.clientWidth : 360;
          const h = el ? el.clientHeight : 260;
          const canvas = p.createCanvas(w, h);
          canvas.style('display', 'block');
          p.pixelDensity(Math.min(window.devicePixelRatio || 1, 2));

          for (let i = 0; i < 24; i++) {
            spawnParticle();
          }
        };

        p.windowResized = () => {
          const el = containerRef.current;
          if (!el) return;
          p.resizeCanvas(el.clientWidth, el.clientHeight);
        };

        const triggerTouchEffect = (tx: number, ty: number) => {
          if (tx < 0 || ty < 0 || tx > p.width || ty > p.height) return;
          ripples.push({
            x: tx,
            y: ty,
            r: 8,
            alpha: 190,
            color: accentRef.current,
          });
          for (let i = 0; i < 4; i++) {
            spawnParticle(tx, ty, true);
          }
          if (particles.length > 48) {
            particles.splice(0, particles.length - 48);
          }
        };

        p.mousePressed = () => {
          triggerTouchEffect(p.mouseX, p.mouseY);
        };

        p.mouseMoved = () => {
          if (p.frameCount % 6 === 0) {
            triggerTouchEffect(p.mouseX, p.mouseY);
          }
        };

        p.draw = () => {
          p.clear();

          // Soft ambient lightstick glow
          const glow = p.color(accentRef.current);
          glow.setAlpha(38);
          p.noStroke();
          p.fill(glow);
          const pulse = Math.sin(p.frameCount * 0.04) * 14;
          p.ellipse(p.width * 0.78, p.height * 0.32, 130 + pulse, 130 + pulse);

          const blueGlow = p.color('#3A86FF');
          blueGlow.setAlpha(28);
          p.fill(blueGlow);
          p.ellipse(p.width * 0.18, p.height * 0.72, 110 - pulse * 0.6, 110 - pulse * 0.6);

          // Update & draw ripples
          for (let i = ripples.length - 1; i >= 0; i--) {
            const rp = ripples[i];
            rp.r += 2.2;
            rp.alpha -= 5;
            const c = p.color(rp.color);
            c.setAlpha(Math.max(0, rp.alpha));
            p.noFill();
            p.stroke(c);
            p.strokeWeight(1.8);
            p.ellipse(rp.x, rp.y, rp.r, rp.r);
            if (rp.alpha <= 0) {
              ripples.splice(i, 1);
            }
          }

          // Update & draw floating K-pop particles
          for (let i = 0; i < particles.length; i++) {
            const pt = particles[i];
            pt.x += pt.vx;
            pt.y += pt.vy;
            pt.angle += pt.vAngle;

            if (pt.y < -16) {
              pt.y = p.height + 14;
              pt.x = p.random(p.width);
            }
            if (pt.x < -16) pt.x = p.width + 14;
            if (pt.x > p.width + 16) pt.x = -14;

            const c = p.color(pt.color);
            c.setAlpha(190);

            if (pt.kind === 'sparkle') {
              p.noStroke();
              p.fill(c);
              drawFourPointStar(pt.x, pt.y, pt.size, pt.angle);
            } else if (pt.kind === 'dot') {
              p.noStroke();
              p.fill(c);
              p.ellipse(pt.x, pt.y, pt.size * 0.85, pt.size * 0.85);
            } else {
              p.noFill();
              p.stroke(c);
              p.strokeWeight(1.8);
              p.ellipse(pt.x, pt.y, pt.size * 1.35, pt.size * 1.35);
            }
          }
        };
      };

      instance = new P5(sketch, containerRef.current);
    }

    mountSketch();

    return () => {
      isCancelled = true;
      if (instance) {
        instance.remove();
        instance = null;
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`pointer-events-auto absolute inset-0 overflow-hidden ${className}`}
      aria-hidden="true"
    />
  );
}
