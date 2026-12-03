'use client';

import React, { useEffect, useRef, useState } from 'react';

export default function ScrollRingCursor() {
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [hoveringInteractive, setHoveringInteractive] = useState(false);
  const [progress, setProgress] = useState(0);

  const cursorRef = useRef<HTMLDivElement | null>(null);
  const targetPos = useRef({ x: -100, y: -100 });
  const currentPos = useRef({ x: -100, y: -100 });
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const pointerQuery = window.matchMedia(
      '(min-width: 768px) and (hover: hover) and (pointer: fine)',
    );
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const evaluate = () => {
      setEnabled(pointerQuery.matches && !motionQuery.matches);
    };
    evaluate();

    pointerQuery.addEventListener('change', evaluate);
    motionQuery.addEventListener('change', evaluate);

    return () => {
      pointerQuery.removeEventListener('change', evaluate);
      motionQuery.removeEventListener('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    const step = () => {
      const dx = targetPos.current.x - currentPos.current.x;
      const dy = targetPos.current.y - currentPos.current.y;

      currentPos.current.x += dx * 0.24;
      currentPos.current.y += dy * 0.24;

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0) translate(-50%, -50%)`;
      }

      if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
        rafRef.current = window.requestAnimationFrame(step);
      } else {
        currentPos.current.x = targetPos.current.x;
        currentPos.current.y = targetPos.current.y;
        if (cursorRef.current) {
          cursorRef.current.style.transform = `translate3d(${currentPos.current.x}px, ${currentPos.current.y}px, 0) translate(-50%, -50%)`;
        }
        rafRef.current = null;
      }
    };

    const scheduleStep = () => {
      if (rafRef.current === null) {
        rafRef.current = window.requestAnimationFrame(step);
      }
    };

    const handleMove = (e: MouseEvent) => {
      targetPos.current.x = e.clientX;
      targetPos.current.y = e.clientY;
      setVisible(true);
      scheduleStep();

      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('a, button, input, select, textarea, [role="button"]'),
      );
      setHoveringInteractive(isInteractive);
    };

    const handleLeave = () => {
      setVisible(false);
    };

    const handleScroll = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      setProgress(pct);
    };

    handleScroll();
    window.addEventListener('mousemove', handleMove, { passive: true });
    document.addEventListener('mouseleave', handleLeave);
    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('mousemove', handleMove);
      document.removeEventListener('mouseleave', handleLeave);
      window.removeEventListener('scroll', handleScroll);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [enabled]);

  if (!enabled) return null;

  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className={`fixed top-0 left-0 z-[90] pointer-events-none transition-opacity duration-200 will-change-transform ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      <div
        className={`relative flex items-center justify-center transition-transform duration-150 ${
          hoveringInteractive ? 'scale-125' : 'scale-100'
        }`}
      >
        <svg width="38" height="38" viewBox="0 0 38 38" className="-rotate-90">
          <circle
            cx="19"
            cy="19"
            r={radius}
            fill="none"
            stroke="rgba(10, 11, 14, 0.22)"
            strokeWidth="1.5"
          />
          <circle
            cx="19"
            cy="19"
            r={radius}
            fill="none"
            stroke="#FF4F00"
            strokeWidth="2"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            strokeLinecap="square"
          />
        </svg>
        <span
          className={`absolute w-1.5 h-1.5 rounded-full transition-colors duration-150 ${
            hoveringInteractive ? 'bg-[#FF4F00]' : 'bg-[#0A0B0E]'
          }`}
        />
      </div>
    </div>
  );
}
