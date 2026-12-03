'use client';

import React, { useEffect, useRef } from 'react';
import { observeVisibility } from '@/src/utils/observeVisibility';

interface ParticlesProps {
  count?: number;
  color?: string;
  accentColor?: string;
  linkDistance?: number;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  accent: boolean;
  alpha: number;
}

/**
 * Interactive floating particle constellation canvas with smooth mouse parallax.
 */
export default function Particles({
  count = 56,
  color = '255, 255, 255',
  accentColor = '255, 79, 0',
  linkDistance = 120,
  className = '',
}: ParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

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
    let particles: Particle[] = [];

    const initParticles = (w: number, h: number) => {
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.36,
        vy: (Math.random() - 0.5) * 0.36,
        r: Math.random() * 1.6 + 0.8,
        accent: i % 5 === 0,
        alpha: Math.random() * 0.55 + 0.22,
      }));
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, parent.clientWidth);
      height = Math.max(1, parent.clientHeight);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (particles.length === 0) {
        initParticles(width, height);
      }
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };

    const onLeave = () => {
      pointerRef.current.active = false;
    };

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    resize();

    let rafId = 0;
    let visible = true;

    const render = () => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReduced) {
          p.x += p.vx;
          p.y += p.vy;

          if (pointerRef.current.active) {
            const dx = p.x - pointerRef.current.x;
            const dy = p.y - pointerRef.current.y;
            const dist = Math.hypot(dx, dy);
            if (dist < 130 && dist > 1) {
              const force = ((130 - dist) / 130) * 0.38;
              p.x += (dx / dist) * force;
              p.y += (dy / dist) * force;
            }
          }

          if (p.x < 0) p.x = width;
          if (p.x > width) p.x = 0;
          if (p.y < 0) p.y = height;
          if (p.y > height) p.y = 0;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.accent
          ? `rgba(${accentColor}, ${p.alpha + 0.15})`
          : `rgba(${color}, ${p.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dist = Math.hypot(p.x - q.x, p.y - q.y);
          if (dist < linkDistance) {
            const lineAlpha = (1 - dist / linkDistance) * 0.14;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle =
              p.accent || q.accent
                ? `rgba(${accentColor}, ${lineAlpha * 1.25})`
                : `rgba(${color}, ${lineAlpha})`;
            ctx.lineWidth = 0.7;
            ctx.stroke();
          }
        }
      }

    };

    // Animate only while the hero is on screen (no work when scrolled away).
    const frame = () => {
      render();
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

    render();
    startLoop();

    return () => {
      stopVisibility();
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
    };
  }, [count, color, accentColor, linkDistance]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 w-full h-full ${className}`}
    />
  );
}
