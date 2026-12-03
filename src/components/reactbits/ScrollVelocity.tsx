'use client';

import React, { useEffect, useRef } from 'react';
import { observeVisibility } from '@/src/utils/observeVisibility';
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion';

interface ScrollVelocityProps {
  children: React.ReactNode;
  baseVelocity?: number;
  className?: string;
}

/**
 * Scroll-velocity-reactive seamless marquee strip inspired by React Bits ScrollVelocity.
 */
export default function ScrollVelocity({
  children,
  baseVelocity = -22,
  className = '',
}: ScrollVelocityProps) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 350,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1200], [0, 2.5], {
    clamp: false,
  });
  const directionFactor = useRef<number>(1);
  const pausedRef = useRef<boolean>(false);

  const x = useTransform(baseX, (v) => {
    const wrapped = ((v % 50) + 50) % 50;
    return `-${wrapped}%`;
  });

  const wrapRef = useRef<HTMLDivElement | null>(null);
  const onScreenRef = useRef<boolean>(true);
  const reducedMotionRef = useRef<boolean>(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    reducedMotionRef.current = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    if (!wrapRef.current) return;
    return observeVisibility(wrapRef.current, (visible) => {
      onScreenRef.current = visible;
    });
  }, []);

  useAnimationFrame((_, delta) => {
    // Skip all work while the marquee is off-screen or reduced motion is on.
    if (pausedRef.current || !onScreenRef.current) return;
    if (reducedMotionRef.current) return;

    const dt = Math.min(delta, 50) / 1000;
    const vf = velocityFactor.get();
    if (vf < 0) directionFactor.current = -1;
    else if (vf > 0) directionFactor.current = 1;

    let moveBy = directionFactor.current * Math.abs(baseVelocity) * dt * 0.22;
    moveBy += directionFactor.current * moveBy * Math.abs(vf) * 0.6;
    baseX.set(baseX.get() + moveBy);
  });

  return (
    <div
      ref={wrapRef}
      onMouseEnter={() => {
        pausedRef.current = true;
      }}
      onMouseLeave={() => {
        pausedRef.current = false;
      }}
      className={`overflow-hidden w-full select-none ${className}`}
    >
      <motion.div style={{ x }} className="flex w-max will-change-transform">
        <div className="flex items-center shrink-0">{children}</div>
        <div className="flex items-center shrink-0" aria-hidden="true">
          {children}
        </div>
      </motion.div>
    </div>
  );
}
