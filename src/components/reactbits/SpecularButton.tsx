'use client';

import React, { useRef, useState } from 'react';

interface SpecularButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  variant?: 'primary' | 'glass';
  className?: string;
}

/**
 * Architectural precision button with magnetic micro-shift, dual-layer kinetic wipe,
 * and directional cursor specular light sweep.
 */
export default function SpecularButton({
  children,
  variant = 'primary',
  className = '',
  ...props
}: SpecularButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [coords, setCoords] = useState({ x: 50, y: 50 });
  const [magnet, setMagnet] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(false);

  const handleMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    const relY = (e.clientY - rect.top) / rect.height;
    setCoords({ x: relX * 100, y: relY * 100 });
    setMagnet({
      x: (relX - 0.5) * 5,
      y: (relY - 0.5) * 4,
    });
  };

  const handleLeave = () => {
    setHovered(false);
    setMagnet({ x: 0, y: 0 });
  };

  const baseStyles =
    variant === 'primary'
      ? 'bg-[#FF4F00] text-white border-[#FF7A3D]/60 shadow-[0_10px_28px_-10px_rgba(255,79,0,0.65)] hover:bg-[#FF5B14]'
      : 'bg-[#0C0F16]/85 text-white border-white/15 hover:border-[#FF4F00]/65 hover:bg-[#121621]';

  return (
    <button
      ref={btnRef}
      onMouseMove={handleMove}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={handleLeave}
      style={{
        transform: `translate3d(${magnet.x}px, ${magnet.y}px, 0)`,
      }}
      className={`group/btn relative overflow-hidden inline-flex items-center justify-center gap-2 rounded-[4px] border px-5 py-2.5 text-xs sm:text-sm font-semibold tracking-tight transition-[background-color,border-color,box-shadow,transform] duration-200 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F00] ${baseStyles} ${className}`}
      {...props}
    >
      {/* Directional specular sweep */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-200"
        style={{
          opacity: hovered ? 1 : 0,
          background: `radial-gradient(140px circle at ${coords.x}% ${coords.y}%, rgba(255,255,255,0.24), transparent 70%)`,
        }}
      />

      {/* Precision top rim highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/35 to-transparent opacity-60"
      />

      {/* Kinetic vertical text-roll container */}
      <span className="relative z-10 inline-flex items-center gap-2 overflow-hidden">
        <span className="inline-flex items-center gap-2 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:-translate-y-[135%]">
          {children}
        </span>
        <span
          aria-hidden="true"
          className="absolute inset-0 inline-flex items-center justify-center gap-2 translate-y-[135%] transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover/btn:translate-y-0"
        >
          {children}
        </span>
      </span>
    </button>
  );
}
