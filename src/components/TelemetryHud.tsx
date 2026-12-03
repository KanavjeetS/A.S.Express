'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  computeTelemetryState,
  type TelemetryLeg,
  type TelemetryState,
} from '@/src/utils/logisticsLogic';

const LEGS: readonly TelemetryLeg[] = ['DEL HUB', 'ROAD', 'SEA', 'AIR'];

export default function TelemetryHud() {
  const [telemetry, setTelemetry] = useState<TelemetryState>({
    speedKmh: 0,
    speedDisplay: '00 km/h',
    activeLeg: 'DEL HUB',
    progressPercent: 0,
  });

  const lastScrollY = useRef(0);
  const lastTime = useRef(0);
  const decayTimer = useRef<number | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    lastScrollY.current = window.scrollY;
    lastTime.current = performance.now();

    const resolveActiveLeg = (): TelemetryLeg => {
      const probeY = window.innerHeight * 0.42;
      const jetEl = document.querySelector('[data-testid="cargo-jet-wipe"]');
      const partnersEl = document.getElementById('partners-testimonials');
      const oceanEl = document.getElementById('ocean-air');
      const servicesEl = document.getElementById('services');

      if (partnersEl && partnersEl.getBoundingClientRect().top <= probeY) {
        return 'AIR';
      }
      if (jetEl && jetEl.getBoundingClientRect().top <= probeY) {
        return 'AIR';
      }
      if (oceanEl && oceanEl.getBoundingClientRect().top <= probeY) {
        return 'SEA';
      }
      if (servicesEl && servicesEl.getBoundingClientRect().top <= probeY) {
        return 'ROAD';
      }
      return 'DEL HUB';
    };

    const update = () => {
      const now = performance.now();
      const currentY = window.scrollY;
      const dt = Math.max(16, now - lastTime.current);
      const dy = Math.abs(currentY - lastScrollY.current);
      const velocityPxPerSec = (dy / dt) * 1000;

      lastScrollY.current = currentY;
      lastTime.current = now;

      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const activeLeg = resolveActiveLeg();

      setTelemetry(
        computeTelemetryState(currentY, maxScroll, velocityPxPerSec, activeLeg),
      );

      if (decayTimer.current !== null) {
        window.clearTimeout(decayTimer.current);
      }
      decayTimer.current = window.setTimeout(() => {
        const settledMax = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        setTelemetry(
          computeTelemetryState(window.scrollY, settledMax, 0, resolveActiveLeg()),
        );
      }, 160);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update, { passive: true });

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      if (decayTimer.current !== null) {
        window.clearTimeout(decayTimer.current);
      }
    };
  }, []);

  return (
    <aside
      aria-label="Live corridor telemetry"
      data-testid="telemetry-hud"
      className="hidden md:flex fixed top-[84px] left-6 z-40 items-center gap-3 px-3.5 py-2 bg-[#0A0B0E]/92 backdrop-blur-md text-white border border-white/15 shadow-[3px_3px_0px_rgba(255,79,0,0.65)] select-none"
    >
      <div className="flex items-center gap-2 pr-3 border-r border-white/15">
        <span
          className="w-1.5 h-1.5 rounded-full bg-[#FF4F00]"
          aria-hidden="true"
        />
        <span
          data-testid="telemetry-speed"
          className="font-mono-tabular text-xs font-medium tracking-tight text-white min-w-[60px]"
        >
          {telemetry.speedDisplay}
        </span>
      </div>

      <div className="flex items-center gap-1.5 font-mono-tabular text-[10px] tracking-[0.08em]">
        {LEGS.map((leg, index) => {
          const isActive = telemetry.activeLeg === leg;
          return (
            <React.Fragment key={leg}>
              {index > 0 && (
                <span className="text-white/30" aria-hidden="true">
                  ·
                </span>
              )}
              <span
                className={
                  isActive
                    ? 'text-[#FF4F00] font-semibold'
                    : 'text-white/55'
                }
              >
                {leg}
              </span>
            </React.Fragment>
          );
        })}
      </div>
    </aside>
  );
}
