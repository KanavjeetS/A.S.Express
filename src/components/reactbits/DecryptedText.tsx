'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';

interface DecryptedTextProps {
  text: string;
  className?: string;
  speedMs?: number;
  triggerOnHover?: boolean;
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789°·';

/**
 * Snappy scramble-decode kinetic monospace label triggered on viewport entry and hover.
 */
export default function DecryptedText({
  text,
  className = '',
  speedMs = 18,
  triggerOnHover = true,
}: DecryptedTextProps) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(text);
  const timerRef = useRef<number | null>(null);

  const runDecode = useCallback(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
    }

    let iteration = 0;
    timerRef.current = window.setInterval(() => {
      setDisplay(
        text
          .split('')
          .map((char, idx) => {
            if (char === ' ') return ' ';
            if (idx < iteration) return text[idx];
            return GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          })
          .join(''),
      );
      iteration += 1.05;
      if (iteration >= text.length) {
        if (timerRef.current !== null) window.clearInterval(timerRef.current);
        setDisplay(text);
      }
    }, speedMs);
  }, [text, speedMs]);

  useEffect(() => {
    if (!inView) return;
    const startTimer = window.setTimeout(runDecode, 15);
    return () => {
      window.clearTimeout(startTimer);
      if (timerRef.current !== null) window.clearInterval(timerRef.current);
    };
  }, [inView, runDecode]);

  return (
    <span
      ref={ref}
      onMouseEnter={triggerOnHover ? runDecode : undefined}
      className={className}
    >
      {display}
    </span>
  );
}
