'use client';

import React from 'react';

interface ShinyTextProps {
  children: React.ReactNode;
  className?: string;
  speedSeconds?: number;
}

/**
 * Sweeping specular light sheen across inline typography.
 */
export default function ShinyText({
  children,
  className = '',
  speedSeconds = 4.5,
}: ShinyTextProps) {
  return (
    <span
      className={`inline-block bg-clip-text text-transparent bg-[linear-gradient(110deg,#ffffff_35%,#FF8A4C_50%,#ffffff_65%)] bg-[length:220%_100%] animate-shiny-sweep ${className}`}
      style={{ animationDuration: `${speedSeconds}s` }}
    >
      {children}
    </span>
  );
}
