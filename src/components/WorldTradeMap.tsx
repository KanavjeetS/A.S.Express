'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  geoDistance,
  geoGraticule10,
  geoInterpolate,
  geoOrthographic,
  geoPath,
} from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';
import worldAtlas50m from 'world-atlas/countries-50m.json';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Crosshair,
  PlaneLanding,
  PlaneTakeoff,
} from 'lucide-react';
import { INTERNATIONAL_RATES, type InternationalRate } from '@/src/data/rates';
import { REGION_FILTERS, type RegionFilter } from '@/src/utils/logisticsLogic';
import {
  BlurText,
  CountUp,
  DecryptedText,
  SpecularButton,
} from './reactbits';
import { playSnap, playTick } from '@/src/utils/soundEngine';
import { observeVisibility } from '@/src/utils/observeVisibility';

type TradeDirection = 'export' | 'import' | 'both';

interface HubCoordinate {
  lon: number;
  lat: number;
}

const INDIA_COORDS: [number, number] = [77.209, 28.6139];

const HUB_COORDS: Record<string, HubCoordinate> = {
  uae: { lon: 55.2708, lat: 25.2048 },
  malaysia: { lon: 101.6869, lat: 3.139 },
  denmark: { lon: 12.5683, lat: 55.6761 },
  germany: { lon: 8.6821, lat: 50.1109 },
  'new-zealand': { lon: 174.7633, lat: -36.8485 },
  australia: { lon: 151.2093, lat: -33.8688 },
  uk: { lon: -0.1276, lat: 51.5072 },
  thailand: { lon: 100.5018, lat: 13.7563 },
  singapore: { lon: 103.8198, lat: 1.3521 },
  'hong-kong': { lon: 114.1694, lat: 22.3193 },
  usa: { lon: -74.006, lat: 40.7128 },
  canada: { lon: -79.3832, lat: 43.6532 },
};

interface WorldTradeMapProps {
  onSelectDestination?: (destinationId: string) => void;
}

function getTargetRotationForCorridor(destCoords: [number, number]): [number, number] {
  const interp = geoInterpolate(INDIA_COORDS, destCoords);
  const mid = interp(0.36);
  const clampedLat = Math.max(-36, Math.min(36, mid[1]));
  return [-mid[0], -clampedLat];
}

export default function WorldTradeMap({
  onSelectDestination,
}: WorldTradeMapProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [direction, setDirection] = useState<TradeDirection>('both');
  const [activeRegion, setActiveRegion] = useState<RegionFilter>('All');
  const [selectedCorridorId, setSelectedCorridorId] = useState<string>('uae');
  const [hudCoords, setHudCoords] = useState<{ lon: number; lat: number }>({
    lon: 68.4,
    lat: 26.8,
  });

  // Track section scroll entry for gentle camera swing + scale
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 0.92', 'center 0.5'],
  });
  const scrollRotationOffsetRef = useRef<number>(18);
  const globeScale = useTransform(scrollYProgress, [0, 1], [0.94, 1]);

  useMotionValueEvent(scrollYProgress, 'change', (latest) => {
    scrollRotationOffsetRef.current = (1 - Math.min(1, Math.max(0, latest))) * 22;
  });

  // Decode high-resolution 50m world countries once
  const geoData = useMemo(() => {
    const topology = worldAtlas50m as unknown as Topology<{
      countries: GeometryCollection<{ name?: string }>;
      land: GeometryCollection;
    }>;
    const countries = feature(topology, topology.objects.countries);
    const graticule = geoGraticule10();
    const indiaFeature =
      countries.features.find(
        (f) => String(f.id) === '356' || f.properties?.name === 'India',
      ) ?? null;

    return {
      countries,
      indiaFeature,
      graticule,
    };
  }, []);

  const visibleRates = useMemo(() => {
    if (activeRegion === 'All') return INTERNATIONAL_RATES;
    return INTERNATIONAL_RATES.filter((r) => r.region === activeRegion);
  }, [activeRegion]);

  const activeRate = useMemo(() => {
    return (
      INTERNATIONAL_RATES.find((r) => r.id === selectedCorridorId) ??
      INTERNATIONAL_RATES[0]
    );
  }, [selectedCorridorId]);

  // Target rotation state & pointer drag state
  const targetRotRef = useRef<[number, number]>(
    getTargetRotationForCorridor([HUB_COORDS.uae.lon, HUB_COORDS.uae.lat]),
  );
  const currentRotRef = useRef<[number, number]>([-50, -18]);
  const isDraggingRef = useRef<boolean>(false);
  const dragStartRef = useRef<{ x: number; y: number; rot: [number, number] }>({
    x: 0,
    y: 0,
    rot: [-68, -26],
  });
  const manualOverrideRef = useRef<boolean>(false);

  // Sync target camera rotation whenever selected corridor changes
  useEffect(() => {
    const coord = HUB_COORDS[activeRate.id];
    if (!coord) return;
    manualOverrideRef.current = false;
    targetRotRef.current = getTargetRotationForCorridor([coord.lon, coord.lat]);
  }, [activeRate.id]);

  // 60fps High-DPI Canvas 3D Orthographic Globe Renderer
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = wrap.clientWidth;
    let height = wrap.clientHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = wrap.clientWidth;
      height = wrap.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    let rafId = 0;
    let visible = true;
    const startTime = performance.now();
    let lastHudUpdate = 0;

    const renderFrame = (now: number) => {
      const elapsed = reducedMotion ? 1.5 : (now - startTime) / 1000;

      // Interpolate smooth sphere rotation
      const scrollSwing = manualOverrideRef.current
        ? 0
        : scrollRotationOffsetRef.current;
      const desiredLon = targetRotRef.current[0] - scrollSwing;
      const desiredLat = targetRotRef.current[1];

      if (!isDraggingRef.current && !manualOverrideRef.current) {
        if (reducedMotion) {
          currentRotRef.current[0] = desiredLon;
          currentRotRef.current[1] = desiredLat;
        } else {
          // Shortest angular lerp for longitude
          let dLon = desiredLon - currentRotRef.current[0];
          while (dLon > 180) dLon -= 360;
          while (dLon < -180) dLon += 360;
          currentRotRef.current[0] += dLon * 0.075;
          currentRotRef.current[1] += (desiredLat - currentRotRef.current[1]) * 0.075;
        }
      }

      if (now - lastHudUpdate > 120) {
        lastHudUpdate = now;
        setHudCoords({
          lon: Number((-currentRotRef.current[0]).toFixed(1)),
          lat: Number((-currentRotRef.current[1]).toFixed(1)),
        });
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.max(120, Math.min(width, height) * 0.43);

      const projection = geoOrthographic()
        .scale(radius)
        .translate([cx, cy])
        .clipAngle(90)
        .rotate([currentRotRef.current[0], currentRotRef.current[1], 0]);

      const pathGen = geoPath(projection, ctx);

      // 1. Atmospheric Outer Rim Halo (Fresnel scatter)
      const atmoGrad = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.88,
        cx,
        cy,
        radius * 1.24,
      );
      atmoGrad.addColorStop(0, 'rgba(56, 189, 248, 0.14)');
      atmoGrad.addColorStop(0.45, 'rgba(255, 79, 0, 0.05)');
      atmoGrad.addColorStop(1, 'rgba(6, 7, 10, 0)');
      ctx.fillStyle = atmoGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2);
      ctx.fill();

      // 2. 3D Ocean Sphere Body Shading
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.22,
        cy - radius * 0.25,
        radius * 0.08,
        cx,
        cy,
        radius,
      );
      sphereGrad.addColorStop(0, '#0E1B2F');
      sphereGrad.addColorStop(0.65, '#070D19');
      sphereGrad.addColorStop(1, '#020408');

      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.fill();

      // 3. Subtle Engineering Graticule
      ctx.beginPath();
      pathGen(geoData.graticule);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
      ctx.lineWidth = 0.6;
      ctx.stroke();

      // 4. High-Res 50m Landmasses
      ctx.beginPath();
      pathGen(geoData.countries);
      ctx.fillStyle = '#151B26';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 0.65;
      ctx.stroke();

      // 5. Highlighted India Origin Territory
      if (geoData.indiaFeature) {
        ctx.beginPath();
        pathGen(geoData.indiaFeature);
        ctx.fillStyle = 'rgba(255, 79, 0, 0.38)';
        ctx.fill();
        ctx.strokeStyle = '#FF6B2B';
        ctx.lineWidth = 1.25;
        ctx.stroke();
      }

      // Sphere atmospheric edge rim
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = 1;
      ctx.stroke();

      const viewCenter: [number, number] = [
        -currentRotRef.current[0],
        -currentRotRef.current[1],
      ];

      // 6. 3D Lofted Great-Circle Trade Arcs + Animated Cargo Streams
      const showExport = direction === 'export' || direction === 'both';
      const showImport = direction === 'import' || direction === 'both';

      visibleRates.forEach((rate, index) => {
        const coord = HUB_COORDS[rate.id];
        if (!coord) return;
        const dest: [number, number] = [coord.lon, coord.lat];
        const isSelected = rate.id === activeRate.id;

        const interp = geoInterpolate(INDIA_COORDS, dest);
        const totalDistRad = geoDistance(INDIA_COORDS, dest);
        const peakLift = radius * (0.06 + Math.min(0.24, totalDistRad * 0.095));

        const samples = 44;
        const points: Array<{ x: number; y: number; visible: boolean }> = [];

        for (let s = 0; s <= samples; s++) {
          const t = s / samples;
          const geoPt = interp(t);
          const ang = geoDistance(viewCenter, geoPt);
          const visible = ang < Math.PI * 0.54;
          const proj = projection(geoPt);

          if (proj) {
            const dx = proj[0] - cx;
            const dy = proj[1] - cy;
            const rLen = Math.hypot(dx, dy) || 1;
            const lift = Math.sin(t * Math.PI) * peakLift;
            points.push({
              x: proj[0] + (dx / rLen) * lift,
              y: proj[1] + (dy / rLen) * lift,
              visible,
            });
          } else {
            points.push({ x: 0, y: 0, visible: false });
          }
        }

        // Draw segmented great-circle arc
        ctx.beginPath();
        let penDown = false;
        for (let s = 0; s < points.length; s++) {
          const pt = points[s];
          if (!pt.visible) {
            penDown = false;
            continue;
          }
          if (!penDown) {
            ctx.moveTo(pt.x, pt.y);
            penDown = true;
          } else {
            ctx.lineTo(pt.x, pt.y);
          }
        }

        if (isSelected) {
          ctx.strokeStyle = showExport
            ? 'rgba(255, 102, 36, 0.92)'
            : 'rgba(56, 189, 248, 0.92)';
          ctx.lineWidth = 2.1;
        } else {
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
          ctx.lineWidth = 0.85;
        }
        ctx.stroke();

        // Draw glowing comet particle pulses along visible arc
        const drawPulse = (progressT: number, color: string, rgb: string) => {
          const fIdx = progressT * samples;
          const i0 = Math.min(samples - 1, Math.max(0, Math.floor(fIdx)));
          const frac = fIdx - i0;
          const p0 = points[i0];
          const p1 = points[i0 + 1];
          if (!p0?.visible || !p1?.visible) return;

          const px = p0.x + (p1.x - p0.x) * frac;
          const py = p0.y + (p1.y - p0.y) * frac;

          // Comet halo
          const glow = ctx.createRadialGradient(px, py, 0, px, py, isSelected ? 11 : 6);
          glow.addColorStop(0, `rgba(${rgb}, 0.95)`);
          glow.addColorStop(0.5, `rgba(${rgb}, 0.25)`);
          glow.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(px, py, isSelected ? 11 : 6, 0, Math.PI * 2);
          ctx.fill();

          // Sharp core dot
          ctx.fillStyle = color;
          ctx.beginPath();
          ctx.arc(px, py, isSelected ? 2.6 : 1.7, 0, Math.PI * 2);
          ctx.fill();
        };

        if (showExport) {
          const tOut = (elapsed * 0.34 + index * 0.17) % 1;
          drawPulse(tOut, '#FFB088', '255, 79, 0');
        }
        if (showImport) {
          const tIn = 1 - ((elapsed * 0.29 + index * 0.23 + 0.5) % 1);
          drawPulse(tIn, '#BAE6FD', '56, 189, 248');
        }
      });

      // 7. Expanding Radar Rings + Node Markers for Visible Front Hemisphere
      visibleRates.forEach((rate) => {
        const coord = HUB_COORDS[rate.id];
        if (!coord) return;
        const ptCoords: [number, number] = [coord.lon, coord.lat];
        if (geoDistance(viewCenter, ptCoords) > Math.PI * 0.49) return;
        const proj = projection(ptCoords);
        if (!proj) return;

        const isSelected = rate.id === activeRate.id;

        if (isSelected) {
          // Animated radar ripple ring on active destination
          const pulse = (elapsed * 0.85) % 1;
          ctx.beginPath();
          ctx.arc(proj[0], proj[1], 5 + pulse * 18, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 79, 0, ${(1 - pulse) * 0.75})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          // Diamond crosshair reticle
          ctx.fillStyle = '#FF4F00';
          ctx.beginPath();
          ctx.arc(proj[0], proj[1], 4.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.4;
          ctx.stroke();

          // Crisp architectural callout tag
          const label = `${rate.isoCode} · ${rate.hubCity.toUpperCase()}`;
          ctx.font = '600 10px var(--font-mono), monospace';
          const textW = ctx.measureText(label).width + 14;
          const boxX = proj[0] + 10;
          const boxY = proj[1] - 20;

          ctx.fillStyle = 'rgba(6, 7, 10, 0.9)';
          ctx.fillRect(boxX, boxY, textW, 18);
          ctx.strokeStyle = 'rgba(255, 79, 0, 0.85)';
          ctx.lineWidth = 1;
          ctx.strokeRect(boxX, boxY, textW, 18);

          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(label, boxX + 7, boxY + 12.5);
        } else {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
          ctx.beginPath();
          ctx.arc(proj[0], proj[1], 2.5, 0, Math.PI * 2);
          ctx.fill();

          ctx.font = '500 9.5px var(--font-mono), monospace';
          ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
          ctx.fillText(rate.isoCode, proj[0] + 6, proj[1] + 3);
        }
      });

      // 8. India Primary Origin Beacon (DEL)
      if (geoDistance(viewCenter, INDIA_COORDS) < Math.PI * 0.5) {
        const indiaProj = projection(INDIA_COORDS);
        if (indiaProj) {
          const p1 = (elapsed * 0.65) % 1;
          ctx.beginPath();
          ctx.arc(indiaProj[0], indiaProj[1], 6 + p1 * 26, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 79, 0, ${(1 - p1) * 0.7})`;
          ctx.lineWidth = 1.4;
          ctx.stroke();

          ctx.fillStyle = '#FF4F00';
          ctx.beginPath();
          ctx.arc(indiaProj[0], indiaProj[1], 5.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 1.6;
          ctx.stroke();

          ctx.font = '700 10px var(--font-mono), monospace';
          const tag = 'DEL · INDIA HUB';
          const tw = ctx.measureText(tag).width + 14;
          const bx = indiaProj[0] - tw / 2;
          const by = indiaProj[1] + 11;
          ctx.fillStyle = 'rgba(6, 7, 10, 0.92)';
          ctx.fillRect(bx, by, tw, 18);
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
          ctx.lineWidth = 1;
          ctx.strokeRect(bx, by, tw, 18);
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(tag, bx + 7, by + 12.5);
        }
      }

      ctx.restore();
      // Keep animating only while the globe is on screen.
      rafId =
        !reducedMotion && visible
          ? window.requestAnimationFrame(renderFrame)
          : 0;
    };

    const startLoop = () => {
      if (rafId === 0 && !reducedMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    const stopVisibility = observeVisibility(wrap, (isVisible) => {
      visible = isVisible;
      if (isVisible) startLoop();
    });

    rafId = window.requestAnimationFrame(renderFrame);

    return () => {
      stopVisibility();
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [geoData, visibleRates, activeRate.id, direction]);

  // Interactive Pointer Drag Rotation on Globe
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = true;
    manualOverrideRef.current = true;
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      rot: [...currentRotRef.current] as [number, number],
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    currentRotRef.current = [
      dragStartRef.current.rot[0] + dx * 0.35,
      Math.max(-65, Math.min(65, dragStartRef.current.rot[1] - dy * 0.35)),
    ];
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    isDraggingRef.current = false;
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
                <Crosshair className="w-3 h-3 text-[#FF4F00]" aria-hidden="true" />
                <span>50M TOPOGRAPHIC · ORTHOGRAPHIC 3D</span>
              </span>
              <span>
                CENTER {hudCoords.lat >= 0 ? `${hudCoords.lat}°N` : `${Math.abs(hudCoords.lat)}°S`}{' '}
                {hudCoords.lon >= 0 ? `${hudCoords.lon}°E` : `${Math.abs(hudCoords.lon)}°W`}
              </span>
            </div>

            {/* Interactive Canvas */}
            <div ref={canvasWrapRef} className="w-full h-[420px] sm:h-[540px] lg:h-[600px]">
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
              <span className="text-white/40">DRAG GLOBE TO ORBIT · CLICK LANE TO FOCUS</span>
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
                        isSelected ? 'text-[#FF4F00] font-semibold' : 'text-white/50'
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
