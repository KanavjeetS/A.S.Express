'use client';

/**
 * ScrollScene – Continuous multi-modal scroll-choreographed showcase.
 *
 * All vehicle/environment assets in /public/assets are used strictly for
 * scroll-driven motion, depth parallax, and scene transitions — never static cards:
 *   1. ROAD EXPRESS  : Cutout side-view truck sweeps across a dark asphalt floor
 *   2. HIGHWAY TRACK : Top-down matte truck descends a vertical 2-lane corridor to the port
 *   3. OCEAN -> SKY  : Aerial container ship + ship-wake.mp4 zooms out as clouds-top.jpg parts
 *                      and cutout cargo jet flies nose-first across the sky
 *   4. LAST-MILE     : Scroll-hovering isometric drone delivers urgent priority cargo
 */

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Activity, Clock, Compass, Headphones } from 'lucide-react';
import CutoutImage from './CutoutImage';
import { COMPANY } from '@/src/data/company';
import { observeVisibility } from '@/src/utils/observeVisibility';

interface MilestoneItem {
  index: string;
  tag: string;
  title: string;
  description: string;
  metric: string;
  icon: 'tracking' | 'customer' | 'coverage' | 'support';
}

const MILESTONES: readonly MilestoneItem[] = [
  {
    index: '01',
    tag: 'Live Telemetry',
    title: 'Real-Time AWB Tracking',
    description:
      'Instant scan at our Sarai Jullena intake desk syncing every transit checkpoint through customs release to final POD.',
    metric: '5-Stage Visibility',
    icon: 'tracking',
  },
  {
    index: '02',
    tag: 'Human Desk',
    title: 'Single Point of Accountability',
    description:
      'Direct coordination with New Delhi operations specialists who verify paperwork, packing, and routing before dispatch.',
    metric: 'Zero Ticket Queues',
    icon: 'customer',
  },
  {
    index: '03',
    tag: 'Global Reach',
    title: 'India ⇄ 12+ Countries',
    description:
      'Unified import & export corridors connecting Delhi NCR across North America, Europe, UK, Middle East, and APAC.',
    metric: 'Air · Sea · Road',
    icon: 'coverage',
  },
  {
    index: '04',
    tag: 'Always On',
    title: '24/7 Priority Escalation',
    description:
      'Round-the-clock phone and WhatsApp dispatch desk for time-critical medical, legal, and commercial consignments.',
    metric: COMPANY.phone,
    icon: 'support',
  },
] as const;

const ROAD_CAPABILITIES = [
  { code: '01', title: 'Air Freight', desc: 'Priority Uplift · 3–7 Days' },
  { code: '02', title: 'Ocean Cargo', desc: 'FCL & LCL · Port-to-Port' },
  { code: '03', title: 'Customs Clearance', desc: 'Export Docs & Duty Filing' },
  { code: '04', title: 'Pan-India Express', desc: 'Same-Day Delhi NCR Pickup' },
] as const;

function MilestoneIcon({ type }: { type: MilestoneItem['icon'] }) {
  const cls = 'w-4 h-4 text-[#FF4F00]';
  switch (type) {
    case 'tracking':
      return <Activity className={cls} aria-hidden="true" />;
    case 'customer':
      return <Headphones className={cls} aria-hidden="true" />;
    case 'coverage':
      return <Compass className={cls} aria-hidden="true" />;
    case 'support':
      return <Clock className={cls} aria-hidden="true" />;
  }
}

/* ═══════════════════════════════════════════════════════
   ACT 1 · ROAD EXPRESS — Side-view truck sweeps left across asphalt floor
═══════════════════════════════════════════════════════ */
function RoadSweepAct() {
  const stageRef = useRef<HTMLDivElement>(null);
  const truckRef = useRef<HTMLDivElement>(null);
  const watermarkRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const speedRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const stage = stageRef.current;
    const truck = truckRef.current;
    const watermark = watermarkRef.current;
    const rail = railRef.current;
    const speedEl = speedRef.current;
    if (!stage || !truck || !watermark || !rail) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '+=140%',
          pin: true,
          scrub: 1,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (!speedEl) return;
            const velocity = Math.min(
              96,
              Math.round(Math.abs(self.getVelocity()) * 0.032),
            );
            const cruise = Math.round(Math.sin(self.progress * Math.PI) * 68);
            speedEl.textContent = `${Math.max(cruise, velocity)} km/h`;
          },
        },
      });

      // Cab faces LEFT -> sweep cleanly right to left over the road floor at full solid opacity
      tl.fromTo(
        truck,
        { x: '78vw' },
        { x: '-96vw', ease: 'none', duration: 1 },
        0,
      );

      // Giant editorial background watermark drifts opposite / slower for parallax
      tl.fromTo(
        watermark,
        { x: '10vw' },
        { x: '-22vw', ease: 'none', duration: 1 },
        0,
      );

      // Horizontal freight capabilities rail glides beneath asphalt horizon
      tl.fromTo(
        rail,
        { x: '16vw' },
        { x: '-18vw', ease: 'none', duration: 1 },
        0,
      );
    }, stage);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[100svh] bg-[#06070A] overflow-hidden flex flex-col justify-between"
      aria-label="Road freight animated scroll corridor"
    >
      {/* Subtle Top HUD Bar */}
      <div className="relative z-20 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-24 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-2 px-3 py-1 rounded-[2px] bg-white/[0.05] border border-white/12 font-mono-tabular text-[11px] text-white/80">
            <span className="w-1.5 h-1.5 rounded-full bg-[#FF4F00]" />
            <span ref={speedRef}>0 km/h</span>
          </span>
          <span className="hidden sm:inline font-mono-tabular text-[10px] uppercase tracking-[0.18em] text-white/40">
            ACT 01 · LINE-HAUL DISPATCH
          </span>
        </div>
        <p className="font-mono-tabular text-[11px] uppercase tracking-[0.16em] text-white/50">
          SCROLL TO DRIVE
        </p>
      </div>

      {/* Upper Stage: Giant Parallax Watermark + Cutout Moving Truck */}
      <div className="relative flex-1 w-full flex items-end overflow-hidden">
        {/* Giant Background Editorial Text */}
        <div
          ref={watermarkRef}
          aria-hidden="true"
          className="absolute inset-x-0 bottom-8 whitespace-nowrap pointer-events-none select-none font-display font-bold text-[clamp(4.5rem,14vw,13rem)] leading-none tracking-[-0.04em] text-white/[0.045]"
        >
          OUR SERVICES · AS EXPRESS · DISPATCH
        </div>

        {/* Side-view Freight Truck — pre-baked transparent PNG cutout flush to road line */}
        <div
          ref={truckRef}
          aria-hidden="true"
          className="relative z-10 will-change-transform pointer-events-none select-none w-[86vw] sm:w-[62vw] lg:w-[48vw] max-w-[760px] mb-[-1px]"
          style={{
            filter: 'drop-shadow(0 8px 18px rgba(0,0,0,0.9))',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/truck-side-cutout.png"
            alt=""
            draggable={false}
            className="w-full h-auto block"
          />
        </div>
      </div>

      {/* Lower Asphalt Floor Band with Sliding Freight Capabilities */}
      <div className="relative z-20 w-full bg-[#0C0E14] border-t-2 border-white/20 py-10 sm:py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1280px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
            <h2 className="font-display font-bold text-[clamp(1.7rem,3.4vw,2.75rem)] leading-[1.04] tracking-[-0.03em] text-white">
              Everything your freight needs.{' '}
              <span className="text-white/45">Under one hub.</span>
            </h2>
            <p className="font-mono-tabular text-xs uppercase tracking-[0.14em] text-[#FF4F00]">
              DELHI NCR → GLOBAL
            </p>
          </div>

          <div
            ref={railRef}
            className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 will-change-transform"
          >
            {ROAD_CAPABILITIES.map((cap) => (
              <div
                key={cap.code}
                className="rounded-[4px] bg-white/[0.03] border border-white/10 p-4 sm:p-5"
              >
                <span className="font-mono-tabular text-[10px] text-[#FF4F00] block">
                  {cap.code}
                </span>
                <p className="mt-1 font-display text-base sm:text-lg font-bold text-white">
                  {cap.title}
                </p>
                <p className="mt-0.5 text-xs text-white/55">{cap.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   ACT 2 · VERTICAL HIGHWAY — Top-down truck descends directly to ocean edge
═══════════════════════════════════════════════════════ */
function HighwayCorridorAct() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const highwayRef = useRef<HTMLDivElement>(null);
  const truckTopRef = useRef<HTMLDivElement>(null);
  const [truckError, setTruckError] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add('(min-width: 768px)', () => {
        const highway = highwayRef.current;
        const truck = truckTopRef.current;
        if (!highway || !truck) return;

        gsap.fromTo(
          truck,
          { y: 20 },
          {
            y: () =>
              Math.max(120, highway.offsetHeight - truck.offsetHeight - 16),
            ease: 'none',
            scrollTrigger: {
              trigger: highway,
              start: 'top 65%',
              end: 'bottom 72%',
              scrub: 0.9,
              invalidateOnRefresh: true,
            },
          },
        );

        const items = gsap.utils.toArray<HTMLElement>(
          '.corridor-milestone-item',
        );
        items.forEach((item) => {
          gsap.fromTo(
            item,
            { opacity: 0.3, y: 24 },
            {
              opacity: 1,
              y: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: item,
                start: 'top 80%',
                end: 'top 48%',
                scrub: 0.6,
              },
            },
          );
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={sectionRef}
      aria-label="Vertical highway milestone progression"
      className="relative bg-[#06070A] text-white border-t border-white/10 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_160px_1fr] lg:grid-cols-[1fr_196px_1fr] gap-8 lg:gap-12 items-stretch">
          {/* Left Sticky Title */}
          <div className="pt-20 md:pt-28 pb-4 md:pb-28">
            <div className="md:sticky md:top-[128px]">
              <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[#FF4F00]">
                ACT 02 · CORRIDOR PRECISION
              </p>
              <h2 className="mt-3 font-display font-bold text-[clamp(2.1rem,4vw,3.3rem)] leading-[0.98] tracking-[-0.03em]">
                <span className="block text-white/40">RELIABILITY</span>
                <span className="block text-white">AT EVERY MILESTONE</span>
              </h2>
              <p className="mt-5 text-sm sm:text-base text-white/60 leading-relaxed max-w-[40ch]">
                Every domestic consignment and export parcel moves cleanly along
                one tracked corridor from Sarai Jullena to port and tarmac.
              </p>
            </div>
          </div>

          {/* Center Matte-Black Vertical 2-Lane Highway leading straight to the sea */}
          <div
            ref={highwayRef}
            aria-hidden="true"
            className="hidden md:block relative bg-[#0B0D12] min-h-[920px] border-x border-white/12 overflow-hidden"
          >
            <div className="absolute inset-y-0 left-3 w-px bg-white/10" />
            <div className="absolute inset-y-0 right-3 w-px bg-white/10" />
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-white/25" />

            <div className="absolute top-[12%] inset-x-0 flex justify-between px-2 font-mono-tabular text-[9px] text-white/35">
              <span>KM 00</span>
              <span>DEL</span>
            </div>
            <div className="absolute top-[40%] inset-x-0 flex justify-between px-2 font-mono-tabular text-[9px] text-white/35">
              <span>KM 25</span>
              <span>IGI</span>
            </div>
            <div className="absolute top-[68%] inset-x-0 flex justify-between px-2 font-mono-tabular text-[9px] text-white/35">
              <span>KM 50</span>
              <span>ICD</span>
            </div>
            <div className="absolute bottom-4 inset-x-0 flex justify-between px-2 font-mono-tabular text-[9px] text-[#38BDF8]">
              <span>PORT</span>
              <span>SEA ↓</span>
            </div>

            {/* Top-Down Truck driving downward */}
            <div
              ref={truckTopRef}
              className="relative z-10 w-[132px] lg:w-[152px] mx-auto will-change-transform select-none pointer-events-none"
            >
              {!truckError ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src="/assets/truck-top.jpg"
                  alt=""
                  draggable={false}
                  onError={() => setTruckError(true)}
                  className="w-full h-auto block mix-blend-lighten brightness-[0.94] contrast-[1.18]"
                  style={{
                    maskImage:
                      'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
                    WebkitMaskImage:
                      'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
                  }}
                />
              ) : (
                <div className="w-[68px] h-[200px] mx-auto bg-[#1B1F27] border border-[#FF4F00]/60" />
              )}
              {/* Warm Headlight Wash */}
              <div
                aria-hidden="true"
                className="w-24 h-16 mx-auto -mt-2"
                style={{
                  background:
                    'radial-gradient(ellipse 60% 100% at 50% 0%, rgba(255,180,100,0.28), transparent 75%)',
                }}
              />
            </div>
          </div>

          {/* Right Column: Concise Milestone Nodes */}
          <div className="pb-20 md:py-28">
            <div className="space-y-6 md:space-y-16">
              {MILESTONES.map((item) => (
                <article
                  key={item.index}
                  className="corridor-milestone-item rounded-[4px] bg-[#0D1017]/90 border border-white/10 p-6 hover:border-white/25 transition-colors"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="w-9 h-9 rounded-[4px] bg-white/[0.04] border border-white/12 flex items-center justify-center">
                      <MilestoneIcon type={item.icon} />
                    </div>
                    <span className="font-mono-tabular text-[11px] text-[#FF4F00]">
                      {item.index} · {item.tag}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg sm:text-xl font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-sm text-white/60 leading-relaxed">
                    {item.description}
                  </p>
                  <p className="mt-4 pt-3 border-t border-white/10 font-mono-tabular text-xs text-white/80">
                    {item.metric}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   ACT 3 · OCEAN ASCENT -> CLOUDS -> JET FLY-OVER WIPE
═══════════════════════════════════════════════════════ */
function OceanSkyAct() {
  const stageRef = useRef<HTMLDivElement>(null);
  const shipRef = useRef<HTMLDivElement>(null);
  const wakeRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const cloudsRef = useRef<HTMLDivElement>(null);
  const jetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const stage = stageRef.current;
    const ship = shipRef.current;
    const wake = wakeRef.current;
    const hud = hudRef.current;
    const clouds = cloudsRef.current;
    const jet = jetRef.current;
    if (!stage || !ship || !wake || !hud || !clouds || !jet) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: stage,
          start: 'top top',
          end: '+=200%',
          pin: true,
          scrub: 1.15,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      // Phase 1 (0 -> 0.55): Aerial camera zooms OUT above sailing vessel
      tl.fromTo(
        ship,
        { scale: 1.38, y: '10vh', opacity: 1 },
        {
          scale: 0.52,
          y: '-4vh',
          opacity: 0.78,
          ease: 'power1.inOut',
          duration: 0.65,
        },
        0,
      );

      tl.fromTo(
        wake,
        { opacity: 0.25, scale: 1.08 },
        { opacity: 0.55, scale: 1, ease: 'none', duration: 0.55 },
        0,
      );

      // Phase 2 (0.12 -> 0.60): Flanking telemetry markers appear then fade as camera climbs
      tl.fromTo(
        hud,
        { opacity: 0, scale: 0.96 },
        { opacity: 1, scale: 1, ease: 'power2.out', duration: 0.25 },
        0.12,
      );
      tl.to(
        hud,
        { opacity: 0, scale: 1.04, ease: 'power1.in', duration: 0.2 },
        0.52,
      );

      // Phase 3 (0.45 -> 0.90): High-altitude cloud layer drifts inward/outward over the sea
      tl.fromTo(
        clouds,
        { opacity: 0, scale: 0.92 },
        { opacity: 0.92, scale: 1.18, ease: 'power2.inOut', duration: 0.45 },
        0.45,
      );

      // Phase 4 (0.58 -> 1.0): Cargo jet (nose pointing RIGHT) sweeps cleanly across the sky
      tl.fromTo(
        jet,
        { x: '-110vw', opacity: 0.95 },
        { x: '115vw', opacity: 1, ease: 'power1.inOut', duration: 0.42 },
        0.58,
      );
    }, stage);

    // Pause the looping ocean video while this scene is off-screen.
    const video = stage.querySelector('video');
    const stopVisibility = observeVisibility(stage, (isVisible) => {
      if (!video) return;
      if (isVisible) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });

    return () => {
      stopVisibility();
      ctx.revert();
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[100svh] overflow-hidden bg-[#04101C]"
      aria-label="Ocean freight ascent and air cargo flyover transition"
    >
      {/* Background Ocean Wake Video */}
      <div
        ref={wakeRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
      >
        <video
          src="/assets/ship-wake.mp4"
          poster="/assets/ship-top.jpg"
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover opacity-45"
          style={{ filter: 'brightness(0.75) saturate(1.15)' }}
        />
        <div className="absolute inset-0 bg-[#04101C]/55" />
      </div>

      {/* Container Ship — radial soft mask eliminates vertical rectangle seam */}
      <div
        ref={shipRef}
        aria-hidden="true"
        className="absolute inset-0 flex items-center justify-center pointer-events-none select-none will-change-transform"
      >
        <div
          className="w-[min(86vw,440px)] aspect-[9/16] relative"
          style={{
            maskImage:
              'radial-gradient(ellipse 46% 48% at 50% 50%, black 56%, transparent 98%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 46% 48% at 50% 50%, black 56%, transparent 98%)',
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/ship-top.jpg"
            alt=""
            draggable={false}
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* Flanking Telemetry Pillars around zoomed-out ship */}
      <div
        ref={hudRef}
        className="relative z-10 h-full max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col justify-between py-24 pointer-events-none opacity-0"
      >
        <div className="grid grid-cols-2 gap-4 items-start">
          <div className="max-w-[260px] rounded-2xl bg-[#06070A]/75 backdrop-blur-md border border-white/12 p-4">
            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#38BDF8]">
              ACT 03 · OCEAN FREIGHT
            </span>
            <p className="mt-1 font-display text-base font-bold text-white">
              FCL &amp; LCL Port-to-Port
            </p>
            <p className="mt-1 text-xs text-white/60">
              Full container &amp; consolidated sea cargo cleared end-to-end.
            </p>
          </div>
          <div className="ml-auto max-w-[260px] rounded-2xl bg-[#06070A]/75 backdrop-blur-md border border-white/12 p-4 text-right">
            <span className="font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-[#FF4F00]">
              CUSTOMS &amp; COMPLIANCE
            </span>
            <p className="mt-1 font-display text-base font-bold text-white">
              Single Control Desk
            </p>
            <p className="mt-1 text-xs text-white/60">
              Direct invoice verification, HS classification &amp; zero surprise
              fees.
            </p>
          </div>
        </div>

        <div className="text-center max-w-[540px] mx-auto">
          <h2 className="font-display font-bold text-[clamp(1.75rem,3.6vw,2.9rem)] leading-[1.04] tracking-[-0.03em] text-white drop-shadow-[0_6px_24px_rgba(0,0,0,0.85)]">
            Logistics that moves as fast as your business.
          </h2>
        </div>
      </div>

      {/* Clouds Layer fading over the deep ocean as camera climbs */}
      <div
        ref={cloudsRef}
        aria-hidden="true"
        className="absolute inset-0 z-20 pointer-events-none select-none opacity-0 will-change-transform"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/clouds-top.jpg"
          alt=""
          draggable={false}
          className="w-full h-full object-cover opacity-85"
          style={{
            maskImage:
              'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.6) 0%, black 75%)',
            WebkitMaskImage:
              'radial-gradient(circle at 50% 50%, rgba(0,0,0,0.6) 0%, black 75%)',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#06070A]/35 via-transparent to-[#06070A]/65" />
      </div>

      {/* Cargo Jet — Pre-baked transparent PNG sweeps nose-first Left -> Right across clouds */}
      <div
        ref={jetRef}
        aria-hidden="true"
        className="absolute inset-y-0 left-0 z-30 flex items-center pointer-events-none select-none will-change-transform"
        style={{
          transform: 'translateX(-110vw)',
          filter: 'drop-shadow(0 28px 40px rgba(0,0,0,0.72))',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/assets/jet-top-cutout.png"
          alt=""
          draggable={false}
          className="h-[68vh] sm:h-[78vh] w-auto max-w-none block"
        />
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   ACT 4 · LAST-MILE DRONE FLOAT — Clean scroll-driven hover accent
═══════════════════════════════════════════════════════ */
function DroneFloatBand() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const droneRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.registerPlugin(ScrollTrigger);
    const wrap = wrapRef.current;
    const drone = droneRef.current;
    if (!wrap || !drone) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        drone,
        { y: 38, rotate: -4, scale: 0.9 },
        {
          y: -26,
          rotate: 3,
          scale: 1.05,
          ease: 'none',
          scrollTrigger: {
            trigger: wrap,
            start: 'top 85%',
            end: 'bottom 20%',
            scrub: 0.9,
          },
        },
      );
    }, wrap);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-label="Priority last-mile delivery animation"
      className="relative bg-[#06070A] border-t border-white/10 py-16 md:py-24 overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
        <div>
          <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[#FF4F00] mb-3">
            ACT 04 · PRIORITY LAST-MILE
          </p>
          <h2 className="font-display font-bold text-[clamp(1.9rem,3.6vw,3rem)] leading-[1.04] tracking-[-0.03em] text-white">
            Urgent door-to-door handover across Delhi NCR.
          </h2>
          <p className="mt-4 text-sm sm:text-base text-white/60 max-w-[46ch] leading-relaxed">
            Time-critical medical parcels, signed legal documents, and rapid
            metro dispatches routed straight to the recipient&apos;s gate.
          </p>
        </div>

        <div className="relative flex items-center justify-center py-6">
          {/* Soft alabaster studio halo so dark ink illustration strokes remain crisp on dark canvas */}
          <div
            aria-hidden="true"
            className="absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full pointer-events-none"
            style={{
              background:
                'radial-gradient(circle, rgba(249,248,246,0.92) 0%, rgba(249,248,246,0.68) 44%, rgba(255,79,0,0.14) 64%, transparent 74%)',
            }}
          />
          <div
            ref={droneRef}
            aria-hidden="true"
            className="relative z-10 w-[230px] sm:w-[290px] will-change-transform pointer-events-none select-none"
          >
            <CutoutImage
              src="/assets/drone-iso.jpg"
              lumCutoff={232}
              chromaTolerance={18}
              className="w-full h-auto block"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════════════
   ROOT EXPORT
═══════════════════════════════════════════════════════ */
export default function ScrollScene() {
  return (
    <section
      id="scroll-scene"
      aria-label="AS Express multi-modal fleet scroll experience"
      className="relative w-full bg-[#06070A]"
    >
      <RoadSweepAct />
      <HighwayCorridorAct />
      <OceanSkyAct />
      <DroneFloatBand />
    </section>
  );
}
