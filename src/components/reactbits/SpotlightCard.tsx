'use client';

import React, { useRef, useState } from 'react';

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  spotlightColor?: string;
  className?: string;
}

/**
 * Precision architectural container with subtle corner reticles and cursor light trace.
 */
export default function SpotlightCard({
  children,
  spotlightColor = 'rgba(255, 79, 0, 0.12)',
  className = '',
  ...rest
}: SpotlightCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [pos, setPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    setPos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setOpacity(1)}
      onMouseLeave={() => setOpacity(0)}
      className={`group/card relative overflow-hidden rounded-[6px] border border-white/[0.09] bg-[#090B10]/90 backdrop-blur-xl transition-colors duration-300 hover:border-white/25 ${className}`}
      {...rest}
    >
      {/* Subtle cursor spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, ${spotlightColor}, transparent 68%)`,
        }}
      />

      {/* Architectural corner reticles */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-2 h-2 border-t border-l border-white/25 group-hover/card:border-[#FF4F00]/80 transition-colors"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 w-2 h-2 border-t border-r border-white/25 group-hover/card:border-[#FF4F00]/80 transition-colors"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 w-2 h-2 border-b border-l border-white/25 group-hover/card:border-[#FF4F00]/80 transition-colors"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-0 w-2 h-2 border-b border-r border-white/25 group-hover/card:border-[#FF4F00]/80 transition-colors"
      />

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
}
