import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark';
  className?: string;
}

export default function BrandLogo({
  variant = 'light',
  className = '',
}: BrandLogoProps) {
  const primaryFill = variant === 'dark' ? '#FFFFFF' : '#0A0B0E';
  const subTextColor = variant === 'dark' ? 'text-white/60' : 'text-[#6B7280]';

  return (
    <span
      className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none ${className}`}
    >
      <svg
        width="36"
        height="32"
        viewBox="0 0 36 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Architectural Obsidian Frame Block */}
        <path
          d="M2 25L11.2 5H17.4L12.4 16H17.8L14.5 22.2H9.6L8.2 25H2Z"
          fill={primaryFill}
        />
        {/* Signal Orange Kinetic Swoosh-Arrow */}
        <path
          d="M15.5 25L24.2 12.2H18.4L21.4 7H34L27.5 19.6H22.4L25.4 14.4L19.8 25H15.5Z"
          fill="#FF4F00"
        />
        {/* Precision Horizon Baseline */}
        <rect x="2" y="27.5" width="22" height="2" fill={primaryFill} />
        <rect x="26" y="27.5" width="8" height="2" fill="#FF4F00" />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={`font-display text-[17px] font-bold tracking-[-0.04em] ${
            variant === 'dark' ? 'text-white' : 'text-[#0A0B0E]'
          }`}
        >
          AS <span className="text-[#FF4F00]">EXPRESS</span>
        </span>
        <span
          className={`font-mono-tabular text-[9px] font-medium tracking-[0.14em] uppercase mt-0.5 ${subTextColor}`}
        >
          EST. 2008 · DEL
        </span>
      </span>
    </span>
  );
}
