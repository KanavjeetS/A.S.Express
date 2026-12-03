'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Activity, Clock, Compass, Headphones } from 'lucide-react';
import { COMPANY } from '@/src/data/company';

interface MilestoneCard {
  index: string;
  tag: string;
  title: string;
  description: string;
  metric: string;
  icon: 'tracking' | 'customer' | 'coverage' | 'support';
}

const MILESTONES: readonly MilestoneCard[] = [
  {
    index: '01',
    tag: 'Live Telemetry',
    title: 'Real-Time Tracking',
    description:
      'Every domestic parcel and export air pouch receives an instant AWB scan at Sarai Jullena intake, syncing milestone checkpoints through customs release to final POD.',
    metric: '5-Stage AWB Visibility',
    icon: 'tracking',
  },
  {
    index: '02',
    tag: 'Accountability',
    title: 'Customer-Centric Approach',
    description:
      'Direct access to human dispatch coordinators in New Delhi who verify commercial invoices, packaging integrity, and carrier routing before pickup leaves your door.',
    metric: 'Zero Ticket Queues',
    icon: 'customer',
  },
  {
    index: '03',
    tag: 'Multi-Carrier Reach',
    title: 'Wide Service Coverage',
    description:
      'One unified control desk spanning pan-India metro/regional networks and 12+ international corridors across Europe, North America, Middle East, and Asia-Pacific.',
    metric: '12+ Global Lanes · Pan-India',
    icon: 'coverage',
  },
  {
    index: '04',
    tag: 'Always-On Desk',
    title: '24/7 Dedicated Support',
    description:
      'Round-the-clock escalation assistance via phone and WhatsApp for urgent medical parcels, time-critical legal filings, and high-value commercial consignments.',
    metric: 'Direct +91 98216 53029',
    icon: 'support',
  },
] as const;

function MilestoneIcon({ type }: { type: MilestoneCard['icon'] }) {
  const cls = 'w-5 h-5 text-[#FF4F00]';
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

export default function HighwayMilestones() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const highwayRef = useRef<HTMLDivElement | null>(null);
  const truckTopRef = useRef<HTMLDivElement | null>(null);
  const [truckImgError, setTruckImgError] = useState(false);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
        () => {
          const highway = highwayRef.current;
          const truck = truckTopRef.current;
          if (!highway || !truck) return;

          gsap.fromTo(
            truck,
            { y: 24 },
            {
              y: () => Math.max(120, highway.offsetHeight - truck.offsetHeight - 36),
              ease: 'none',
              scrollTrigger: {
                trigger: highway,
                start: 'top 65%',
                end: 'bottom 70%',
                scrub: 1,
                invalidateOnRefresh: true,
              },
            },
          );

          const cards = gsap.utils.toArray<HTMLElement>('.milestone-card-anim');
          cards.forEach((card) => {
            gsap.fromTo(
              card,
              { opacity: 0.25, y: 36 },
              {
                opacity: 1,
                y: 0,
                duration: 0.65,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 82%',
                  end: 'top 52%',
                  scrub: 0.6,
                },
              },
            );
          });
        },
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      aria-label="Reliability at Every Milestone — Vertical Highway Track"
      className="relative bg-[#FFFFFF] text-[#0A0B0E] border-t border-[#0A0B0E]/12 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-[1fr_168px_1fr] lg:grid-cols-[1fr_204px_1fr] gap-8 lg:gap-12 items-stretch">
          {/* Left Sticky Column */}
          <div className="pt-20 md:pt-28 pb-6 md:pb-28">
            <div className="md:sticky md:top-[132px]">
              <p className="font-mono-tabular text-xs font-medium uppercase tracking-[0.14em] text-[#FF4F00]">
                04 · Land Corridor Precision
              </p>

              <h2 className="mt-3 font-display font-bold text-[clamp(2.2rem,3.9vw,3.5rem)] leading-[0.98] tracking-[-0.03em] text-balance">
                <span className="block text-[#9CA3AF]">RELIABILITY</span>
                <span className="block text-[#0A0B0E]">AT EVERY MILESTONE</span>
              </h2>

              <p className="mt-5 text-base text-[#4B5563] leading-relaxed max-w-[44ch]">
                Since {COMPANY.founded}, AS Express has moved documents,
                parcels, and commercial cargo from New Delhi to the world.
              </p>

              {/* Verified Operational Proof Strip */}
              <div className="mt-8 pt-6 border-t border-[#0A0B0E]/12 grid grid-cols-2 gap-6 max-w-[380px]">
                <div>
                  <span className="block font-mono-tabular text-2xl font-medium text-[#0A0B0E]">
                    EST. {COMPANY.founded}
                  </span>
                  <span className="text-xs text-[#6B7280] mt-1 block">
                    Sarai Jullena Hub, New Delhi
                  </span>
                </div>
                <div>
                  <span className="block font-mono-tabular text-2xl font-medium text-[#FF4F00]">
                    04 / 04
                  </span>
                  <span className="text-xs text-[#6B7280] mt-1 block">
                    Service SLA Checkpoints
                  </span>
                </div>
              </div>

              <div className="mt-7 p-4 bg-[#F9F8F6] border border-[#0A0B0E]/12 max-w-[380px]">
                <span className="block font-mono-tabular text-[10px] uppercase tracking-[0.12em] text-[#6B7280]">
                  Dispatch Hub Origin
                </span>
                <p className="mt-1 text-xs font-medium text-[#0A0B0E] leading-relaxed">
                  {COMPANY.address}
                </p>
              </div>
            </div>
          </div>

          {/* Center Matte-Black (#0A0B0E) Vertical 2-Lane Highway (Desktop) */}
          <div
            ref={highwayRef}
            aria-hidden="true"
            className="hidden md:block relative bg-[#0A0B0E] min-h-[1080px] border-x border-[#0A0B0E] overflow-hidden"
          >
            {/* Outer subtle lane borders */}
            <div className="absolute inset-y-0 left-3 w-px bg-white/10" />
            <div className="absolute inset-y-0 right-3 w-px bg-white/10" />

            {/* Subtle Dashed Center Line */}
            <div className="absolute inset-y-0 left-1/2 -translate-x-1/2 border-l-2 border-dashed border-white/25" />

            {/* Kilometer Marker Ticks */}
            <div className="absolute top-[12%] inset-x-0 flex justify-between px-1.5 font-mono-tabular text-[9px] text-white/35">
              <span>KM 00</span>
              <span>DEL</span>
            </div>
            <div className="absolute top-[38%] inset-x-0 flex justify-between px-1.5 font-mono-tabular text-[9px] text-white/35">
              <span>KM 25</span>
              <span>IGI</span>
            </div>
            <div className="absolute top-[64%] inset-x-0 flex justify-between px-1.5 font-mono-tabular text-[9px] text-white/35">
              <span>KM 50</span>
              <span>ICD</span>
            </div>
            <div className="absolute top-[88%] inset-x-0 flex justify-between px-1.5 font-mono-tabular text-[9px] text-[#FF4F00]/80">
              <span>PORT</span>
              <span>SEA ↓</span>
            </div>

            {/* Top-Down Matte Truck Driving Downward on Scroll */}
            <div
              ref={truckTopRef}
              className="relative z-10 w-[136px] lg:w-[156px] mx-auto will-change-transform select-none pointer-events-none"
            >
              {!truckImgError ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src="/assets/truck-top.jpg"
                  alt=""
                  referrerPolicy="no-referrer"
                  onError={() => setTruckImgError(true)}
                  className="w-full h-auto block mix-blend-lighten brightness-[0.86] contrast-[1.22]"
                  style={{
                    maskImage:
                      'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
                    WebkitMaskImage:
                      'linear-gradient(to right, transparent 0%, black 18%, black 82%, transparent 100%)',
                  }}
                />
              ) : (
                <div className="w-[74px] h-[220px] mx-auto bg-[#1F242D] border border-[#FF4F00]/60 flex flex-col justify-between p-2">
                  <div className="flex-1 bg-[#D1D5DB]/85" />
                  <div className="h-12 mt-2 bg-[#0A0B0E] border-t-2 border-[#FF4F00]" />
                </div>
              )}
            </div>
          </div>

          {/* Right Scrolling Column: 4 Staggered Milestone Cards */}
          <div className="pb-20 md:py-28">
            <div className="relative pl-6 border-l-2 border-[#0A0B0E] md:pl-0 md:border-l-0 space-y-8 md:space-y-24">
              {MILESTONES.map((item) => (
                <article
                  key={item.index}
                  data-testid={`milestone-card-${item.index}`}
                  className="milestone-card-anim relative bg-[#F9F8F6] border border-[#0A0B0E]/15 p-6 sm:p-7 hover:border-[#0A0B0E] hover:shadow-editorial transition-all duration-200"
                >
                  {/* Mobile Timeline Node */}
                  <span
                    aria-hidden="true"
                    className="md:hidden absolute -left-[31px] top-7 w-3 h-3 bg-[#FF4F00] border-2 border-[#0A0B0E]"
                  />

                  <div className="flex items-start justify-between gap-4">
                    <div className="w-10 h-10 bg-white border border-[#0A0B0E]/15 flex items-center justify-center shrink-0">
                      <MilestoneIcon type={item.icon} />
                    </div>
                    <div className="text-right">
                      <span className="block font-mono-tabular text-xs font-medium text-[#FF4F00]">
                        {item.index} / 04
                      </span>
                      <span className="block font-mono-tabular text-[11px] text-[#6B7280] mt-0.5">
                        {item.tag}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-5 font-display text-xl sm:text-2xl font-bold text-[#0A0B0E] leading-tight">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm text-[#4B5563] leading-relaxed">
                    {item.description}
                  </p>

                  <div className="mt-5 pt-3.5 border-t border-[#0A0B0E]/10 flex items-center justify-between text-xs font-mono-tabular">
                    <span className="text-[#6B7280]">AS EXPRESS STANDARD</span>
                    <span className="text-[#0A0B0E] font-medium">
                      {item.metric}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
