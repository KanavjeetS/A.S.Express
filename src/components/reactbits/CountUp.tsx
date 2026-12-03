'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

interface CountUpProps {
  to: number;
  from?: number;
  durationMs?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  className?: string;
  formatLocale?: boolean;
}

/**
 * Smooth eased rolling counter inspired by React Bits CountUp.
 */
export default function CountUp({
  to,
  from = 0,
  durationMs = 900,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
  formatLocale = true,
}: CountUpProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const prevValueRef = useRef<number>(from);
  const [value, setValue] = useState<number>(from);

  useEffect(() => {
    if (!inView) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      const raf = window.requestAnimationFrame(() => {
        setValue(to);
        prevValueRef.current = to;
      });
      return () => window.cancelAnimationFrame(raf);
    }

    const startVal = prevValueRef.current;
    const delta = to - startVal;
    const startTime = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - startTime) / durationMs);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(startVal + delta * eased);
      if (progress < 1) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setValue(to);
        prevValueRef.current = to;
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [to, inView, durationMs]);

  const rounded =
    decimals > 0 ? Number(value.toFixed(decimals)) : Math.round(value);
  const formatted = formatLocale
    ? rounded.toLocaleString('en-IN', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : String(rounded);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
