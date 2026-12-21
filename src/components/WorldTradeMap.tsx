'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Crosshair,
  PlaneLanding,
  PlaneTakeoff,
} from 'lucide-react';
import { INTERNATIONAL_RATES, type InternationalRate } from '@/src/data/rates';
import {
  REGION_FILTERS,
  filterRatesByRegion,
  type RegionFilter,
} from '@/src/utils/logisticsLogic';
import { BlurText, CountUp, DecryptedText, SpecularButton } from './reactbits';
import { playSnap, playTick } from '@/src/utils/soundEngine';
import { observeVisibility } from '@/src/utils/observeVisibility';
import type {
  GlobeMessage,
  GlobeRate,
  GlobeWorkerHud,
  TradeDirection,
} from './globe/globeCore';

interface WorldTradeMapProps {
  onSelectDestination?: (destinationId: string) => void;
}

type HudHandler = (lon: number, lat: number) => void;

/* ----------------------------------------------------------------------------
 * Globe rendering lives off the main thread (see ./globe/*). The page only
 * forwards small state messages (scroll progress, pointer, size, visibility)
 * and writes the HUD readout straight into the DOM.
 * --------------------------------------------------------------------------*/

interface WorkerEntry {
  worker: Worker;
  timer: number;
  onHud: HudHandler | null;
}

// One worker per canvas. Keyed by element so a React strict-mode remount
// re-uses the worker that already owns the transferred canvas.
const workerEntries = new WeakMap<HTMLCanvasElement, WorkerEntry>();

function supportsGlobeWorker(): boolean {
  return (
    typeof Worker !== 'undefined' &&
    typeof OffscreenCanvas !== 'undefined' &&
    typeof (
      HTMLCanvasElement.prototype as { transferControlToOffscreen?: unknown }
    ).transferControlToOffscreen === 'function'
  );
}

function createGlobeWorker(
  canvas: HTMLCanvasElement,
  reduced: boolean,
): WorkerEntry {
  const worker = new Worker(
    new URL('./globe/globe.worker.ts', import.meta.url),
    {
      type: 'module',
    },
  );
  const entry: WorkerEntry = { worker, timer: 0, onHud: null };
  worker.onmessage = (event: MessageEvent<GlobeWorkerHud>) => {
    const msg = event.data;
    if (msg?.type === 'hud') entry.onHud?.(msg.lon, msg.lat);
  };
  const offscreen = canvas.transferControlToOffscreen();
  worker.postMessage({ type: 'init', canvas: offscreen, reduced }, [offscreen]);
  return entry;
}

function formatHud(lon: number, lat: number): string {
  const latText = lat >= 0 ? `${lat}°N` : `${Math.abs(lat)}°S`;
  const lonText = lon >= 0 ? `${lon}°E` : `${Math.abs(lon)}°W`;
  return `CENTER ${latText} ${lonText}`;
}

/**
 * Keeps the latest state of each message kind, so a renderer that attaches
 * later (worker start-up, or the main-thread fallback import) gets it.
 */
class GlobeLink {
  private sink: ((msg: GlobeMessage) => void) | null = null;
  private latest = new Map<GlobeMessage['type'], GlobeMessage>();

  attach(sink: (msg: GlobeMessage) => void): void {
    this.sink = sink;
    this.latest.forEach((msg) => sink(msg));
  }

  detach(): void {
    this.sink = null;
  }

  post(msg: GlobeMessage): void {
    if (msg.type !== 'pointer') this.latest.set(msg.type, msg);
    this.sink?.(msg);
  }
}

export default function WorldTradeMap({
  onSelectDestination,
}: WorldTradeMapProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const hudRef = useRef<HTMLSpanElement | null>(null);
  const draggingRef = useRef<boolean>(false);
  const [link] = useState(() => new GlobeLink());

  const [direction, setDirection] = useState<TradeDirection>('both');
  const [activeRegion, setActiveRegion] = useState<RegionFilter>('All');
  const [selectedCorridorId, setSelectedCorridorId] = useState<string>('uae');

  // Track section scroll entry for gentle camera swing + scale
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.92', 'center 0.5'],
  });
  const globeScale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    link.post({ type: 'scroll', value: latest });
  });

  const visibleRates = useMemo(
    () => filterRatesByRegion(INTERNATIONAL_RATES, activeRegion),
    [activeRegion],
  );

  const activeRate = useMemo(() => {
    return (
      INTERNATIONAL_RATES.find((r) => r.id === selectedCorridorId) ??
      INTERNATIONAL_RATES[0]
    );
  }, [selectedCorridorId]);

  const globeRates = useMemo<GlobeRate[]>(
    () =>
      visibleRates.map((r) => ({
        id: r.id,
        isoCode: r.isoCode,
        hubCity: r.hubCity,
      })),
    [visibleRates],
  );

  // Push direction / selected corridor / visible lanes to the renderer.
  useEffect(() => {
    link.post({
      type: 'config',
      direction,
      activeId: activeRate.id,
      rates: globeRates,
    });
  }, [link, direction, activeRate.id, globeRates]);

  // Mount the globe: worker + OffscreenCanvas when supported, otherwise the
  // same renderer on the main thread. Size and visibility are kept in sync.
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    const onHud: HudHandler = (lon, lat) => {
      if (hudRef.current) hudRef.current.textContent = formatHud(lon, lat);
    };

    let cancelled = false;
    let teardown: () => void = () => {};

    const sendSize = () => {
      link.post({
        type: 'size',
        width: wrap.clientWidth,
        height: wrap.clientHeight,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
    };

    let entry = workerEntries.get(canvas);
    if (entry) {
      // Re-mount (e.g. React strict mode): reuse the worker that owns the canvas.
      window.clearTimeout(entry.timer);
    } else if (supportsGlobeWorker()) {
      entry = createGlobeWorker(canvas, reducedMotion);
      workerEntries.set(canvas, entry);
    }

    if (entry) {
      const current = entry;
      current.onHud = onHud;
      link.attach((msg) => current.worker.postMessage(msg));
      teardown = () => {
        link.detach();
        current.onHud = null;
        current.timer = window.setTimeout(() => {
          current.worker.terminate();
          workerEntries.delete(canvas);
        }, 0);
      };
    } else {
      // Fallback for browsers without OffscreenCanvas: same renderer, main thread.
      import('./globe/globeRenderer').then(({ GlobeRenderer }) => {
        if (cancelled) return;
        const renderer = new GlobeRenderer({ canvas, reducedMotion, onHud });
        link.attach((msg) => renderer.handle(msg));
        teardown = () => {
          link.detach();
          renderer.destroy();
        };
      });
    }

    sendSize();
    const ro = new ResizeObserver(() => sendSize());
    ro.observe(wrap);
    const stopVisibility = observeVisibility(wrap, (visible) => {
      link.post({ type: 'visible', visible });
    });

    return () => {
      cancelled = true;
      ro.disconnect();
      stopVisibility();
      teardown();
    };
  }, [link]);

  // Interactive pointer drag rotation (the renderer owns the rotation state).
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = true;
    link.post({ type: 'pointer', phase: 'down', x: e.clientX, y: e.clientY });
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    link.post({ type: 'pointer', phase: 'move', x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = false;
    link.post({ type: 'pointer', phase: 'up', x: e.clientX, y: e.clientY });
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // Ignore if pointer already released
    }
  };

  const handleSelectRate = (rate: InternationalRate) => {
    playSnap();
    setSelectedCorridorId(rate.id);
  };

  return (
    <section
      id="global-network"
      ref={sectionRef}
      aria-label="Global Import and Export 3D Trade Globe from India"
      className="relative bg-[#06070A] text-white py-20 md:py-28 border-t border-white/[0.09] overflow-hidden"
    >
      <div className="relative z-10 max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Crisp Architectural Header Row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-white/[0.09]">
          <div className="max-w-[680px]">
            <p className="font-mono-tabular text-[11px] uppercase tracking-[0.2em] text-[#FF4F00] mb-3">
              <DecryptedText text="ORBITAL CORRIDOR NETWORK · INDIA ⇄ 12+ COUNTRIES" />
            </p>
            <BlurText
              as="h2"
              text="Global reach, engineered from New Delhi."
              highlightWord="New Delhi."
              className="font-display font-bold text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.02] tracking-[-0.03em] text-white"
            />
          </div>

          {/* Sharp Segmented Direction Bar (Zero Oval Pills) */}
          <div
            role="group"
            aria-label="Trade direction filter"
            className="inline-flex border border-white/[0.12] bg-[#0A0C12] self-start lg:self-end"
          >
            {(
              [
                { id: 'both', label: 'Two-Way', icon: ArrowLeftRight },
                { id: 'export', label: 'Export', icon: PlaneTakeoff },
                { id: 'import', label: 'Import', icon: PlaneLanding },
              ] as const
            ).map((tab) => {
              const active = direction === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    playTick();
                    setDirection(tab.id);
                  }}
                  className={`relative inline-flex items-center gap-2 px-4 py-2.5 font-mono-tabular text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer border-r last:border-r-0 border-white/[0.1] ${
                    active
                      ? 'bg-[#FF4F00] text-white font-semibold'
                      : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Architectural Split Grid: 3D High-Res Globe (7 cols) + Corridor Ledger (5 cols) */}
        <motion.div
          style={{ scale: globeScale }}
          className="mt-8 grid grid-cols-1 lg:grid-cols-12 border border-white/[0.09] bg-[#07090F]"
        >
          {/* Left: High-Res 50m Interactive 3D Globe */}
          <div className="lg:col-span-7 relative min-h-[420px] sm:min-h-[540px] lg:min-h-[600px] border-b lg:border-b-0 lg:border-r border-white/[0.09] overflow-hidden">
            {/* Corner Telemetry Overlays */}
            <div className="pointer-events-none absolute top-4 left-4 right-4 z-10 flex items-center justify-between font-mono-tabular text-[10px] uppercase tracking-[0.14em] text-white/45">
              <span className="inline-flex items-center gap-2">
                <Crosshair
                  className="w-3 h-3 text-[#FF4F00]"
                  aria-hidden="true"
                />
                <span>50M TOPOGRAPHIC · ORTHOGRAPHIC 3D</span>
              </span>
              <span ref={hudRef}>CENTER 26.8°N 68.4°E</span>
            </div>

            {/* Interactive Canvas */}
            <div
              ref={canvasWrapRef}
              className="w-full h-[420px] sm:h-[540px] lg:h-[600px]"
            >
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                aria-label="Interactive 3D Earth trade corridors centered on India"
                className="w-full h-full block cursor-grab active:cursor-grabbing touch-none"
              />
            </div>

            {/* Bottom Legend & Drag Hint */}
            <div className="pointer-events-none absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 font-mono-tabular text-[10px] uppercase tracking-[0.14em]">
              <div className="flex items-center gap-4 text-white/65">
                {(direction === 'export' || direction === 'both') && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-[#FF4F00]" />
                    <span>Export Outbound</span>
                  </span>
                )}
                {(direction === 'import' || direction === 'both') && (
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-[#38BDF8]" />
                    <span>Import Inbound</span>
                  </span>
                )}
              </div>
              <span className="text-white/40">
                DRAG GLOBE TO ORBIT · CLICK LANE TO FOCUS
              </span>
            </div>
          </div>

          {/* Right: Crisp Architectural Corridor Index (Zero Pill Chips) */}
          <div className="lg:col-span-5 flex flex-col justify-between bg-[#080A10]">
            {/* Region Filter Tabs */}
            <div className="flex flex-wrap border-b border-white/[0.09] px-4 pt-4 gap-x-5 gap-y-2">
              {REGION_FILTERS.map((region) => {
                const active = activeRegion === region;
                return (
                  <button
                    key={region}
                    type="button"
                    onClick={() => {
                      playTick();
                      setActiveRegion(region);
                    }}
                    className={`relative pb-3 font-mono-tabular text-[11px] uppercase tracking-[0.1em] transition-colors cursor-pointer ${
                      active
                        ? 'text-white font-semibold'
                        : 'text-white/45 hover:text-white/85'
                    }`}
                  >
                    <span>{region}</span>
                    {active && (
                      <motion.span
                        layoutId="region-tab-bar"
                        className="absolute inset-x-0 bottom-0 h-[2px] bg-[#FF4F00]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Selected Active Corridor Readout */}
            <div className="p-5 sm:p-6 border-b border-white/[0.09] bg-[#0B0E16]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#FF4F00]">
                    ACTIVE LANE · {activeRate.region}
                  </span>
                  <h3 className="mt-1 font-display text-2xl font-bold text-white tracking-tight">
                    New Delhi ⇄ {activeRate.country}
                  </h3>
                  <p className="mt-1 font-mono-tabular text-xs text-white/55">
                    {activeRate.hubCity} · {activeRate.transitDays}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <span className="block font-mono-tabular text-2xl font-bold text-white">
                    ₹<CountUp to={activeRate.ratePerKgInr} durationMs={380} />
                  </span>
                  <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/45">
                    Per kg base
                  </span>
                </div>
              </div>
            </div>

            {/* 2-Column Clean Hairline Corridor Ledger */}
            <div className="flex-1 grid grid-cols-2 divide-x divide-y divide-white/[0.06] content-start">
              {visibleRates.map((rate, i) => {
                const isSelected = rate.id === activeRate.id;
                return (
                  <button
                    key={rate.id}
                    type="button"
                    onClick={() => handleSelectRate(rate)}
                    onMouseEnter={() => setSelectedCorridorId(rate.id)}
                    className={`group relative px-4 py-3 text-left transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-[#FF4F00]/12 text-white'
                        : 'bg-transparent text-white/70 hover:bg-white/[0.03] hover:text-white'
                    }`}
                  >
                    {isSelected && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 left-0 w-[2px] bg-[#FF4F00]"
                      />
                    )}
                    <div className="min-w-0">
                      <span className="block font-mono-tabular text-[9px] text-white/35">
                        {String(i + 1).padStart(2, '0')} · {rate.isoCode}
                      </span>
                      <span className="block text-xs sm:text-sm font-medium truncate">
                        {rate.country}
                      </span>
                    </div>
                    <span
                      className={`font-mono-tabular text-xs shrink-0 ${
                        isSelected
                          ? 'text-[#FF4F00] font-semibold'
                          : 'text-white/50'
                      }`}
                    >
                      ₹{rate.ratePerKgInr}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom Direct CTA */}
            {onSelectDestination && (
              <div className="p-4 sm:p-5 border-t border-white/[0.09] bg-[#07090F]">
                <SpecularButton
                  type="button"
                  variant="primary"
                  onClick={() => {
                    playSnap();
                    onSelectDestination(activeRate.id);
                  }}
                  className="w-full py-3 font-mono-tabular text-xs uppercase tracking-[0.12em]"
                >
                  <span>Estimate {activeRate.country} Rate</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </SpecularButton>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
