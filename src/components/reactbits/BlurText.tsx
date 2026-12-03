'use client';

import React from 'react';
import { motion } from 'framer-motion';

interface BlurTextProps {
  text: string;
  delay?: number;
  stepDelay?: number;
  className?: string;
  highlightWord?: string;
  highlightClassName?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  animateOnMount?: boolean;
}

/**
 * Staggered word-level blur-to-sharp reveal inspired by React Bits BlurText.
 */
export default function BlurText({
  text,
  delay = 0,
  stepDelay = 0.06,
  className = '',
  highlightWord,
  highlightClassName = 'text-[#FF4F00]',
  as = 'h2',
  animateOnMount = false,
}: BlurTextProps) {
  const words = text.split(' ');
  const MotionTag = motion[as];

  return (
    <MotionTag className={className}>
      {words.map((word, idx) => {
        const cleanWord = word.replace(/[.,!?]/g, '').toLowerCase();
        const isHighlighted =
          highlightWord &&
          cleanWord === highlightWord.replace(/[.,!?]/g, '').toLowerCase();

        return (
          <motion.span
            key={`${word}-${idx}`}
            initial={{ opacity: 0, y: 18, filter: 'blur(12px)' }}
            {...(animateOnMount
              ? { animate: { opacity: 1, y: 0, filter: 'blur(0px)' } }
              : {
                  whileInView: { opacity: 1, y: 0, filter: 'blur(0px)' },
                  viewport: { once: true, amount: 0.35 },
                })}
            transition={{
              duration: 0.65,
              delay: delay + idx * stepDelay,
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`inline-block mr-[0.26em] last:mr-0 ${
              isHighlighted ? highlightClassName : ''
            }`}
          >
            {word}
          </motion.span>
        );
      })}
    </MotionTag>
  );
}
