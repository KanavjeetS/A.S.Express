'use client';

import React, { useEffect, useRef } from 'react';
import { observeVisibility } from '@/src/utils/observeVisibility';

interface TopographyProps {
  lineColor?: string;
  accentColor?: string;
  className?: string;
}

/**
 * Animated flowing topographic wave lines inspired by React Bits Waves / Topography.
 */
export default function Topography({
  lineColor = 'rgba(255, 255, 255, 0.06)',
  accentColor = 'rgba(255, 79, 0, 0.14)',
  className = '',
}: TopographyProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number }>({ x: -1, y: -1 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = 1;
    let height = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, parent.clientWidth);
      height = Math.max(1, parent.clientHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      };
    };

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('pointermove', onMove, { passive: true });
    resize();

    let rafId = 0;
    let visible = true;
    const start = performance.now();

    const draw = (now: number) => {
      const t = prefersReduced ? 0.5 : (now - start) * 0.0008;
      ctx.clearRect(0, 0, width, height);

      const rows = 14;
      const stepX = 24;

      for (let r = 0; r < rows; r++) {
        const baseY = (height / (rows + 1)) * (r + 1);
        ctx.beginPath();
        for (let x = 0; x <= width + stepX; x += stepX) {
          const wave1 = Math.sin(x * 0.0045 + t + r * 0.55) * 18;
          const wave2 = Math.cos(x * 0.009 - t * 0.7 + r * 0.3) * 9;
          let lift = 0;
          if (pointerRef.current.x >= 0) {
            const dist = Math.hypot(
              x - pointerRef.current.x,
              baseY - pointerRef.current.y,
            );
            if (dist < 180) {
              lift = -Math.pow(1 - dist / 180, 2) * 26;
            }
          }
          const y = baseY + wave1 + wave2 + lift;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = r % 4 === 1 ? accentColor : lineColor;
        ctx.lineWidth = r % 4 === 1 ? 1.15 : 0.85;
        ctx.stroke();
      }

    };

    // Animate only while the section is on screen.
    const frame = (now: number) => {
      draw(now);
      rafId =
        visible && !prefersReduced ? window.requestAnimationFrame(frame) : 0;
    };

    const startLoop = () => {
      if (rafId === 0 && !prefersReduced) {
        rafId = window.requestAnimationFrame(frame);
      }
    };

    const stopVisibility = observeVisibility(canvas, (isVisible) => {
      visible = isVisible;
      if (isVisible) startLoop();
    });

    draw(performance.now());
    startLoop();

    return () => {
      stopVisibility();
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
    };
  }, [lineColor, accentColor]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}
