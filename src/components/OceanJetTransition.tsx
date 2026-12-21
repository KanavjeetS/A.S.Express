'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Anchor, Plane, Truck } from 'lucide-react';
import { COURIER_PARTNERS } from '@/src/data/partners';
import { TESTIMONIALS } from '@/src/data/testimonials';
import {
  BlurText,
  DecryptedText,
  ScrollVelocity,
  SpotlightCard,
} from './reactbits';
import { playTick } from '@/src/utils/soundEngine';

interface ModeSummary {
  id: string;
  tag: string;
  title: string;
  caption: string;
  metric: string;
  icon: 'truck' | 'sea' | 'air';
}

const MODE_SUMMARIES: readonly ModeSummary[] = [
  {
    id: 'road',
    tag: '01 · ROAD EXPRESS',
    title: 'Pan-India Line-Haul',
    caption:
      'Same-day Delhi NCR dispatch and overnight surface corridors across India.',
    metric: '24–72h Metro',
    icon: 'truck',
  },
  {
    id: 'sea',
    tag: '02 · OCEAN FREIGHT',
    title: 'Global Maritime Cargo',
    caption:
      'Cost-effective FCL & LCL container shipping with full export customs clearance.',
    metric: 'Port-to-Port',
    icon: 'sea',
  },
  {
    id: 'air',
    tag: '03 · AIR PRIORITY',
    title: 'Express International',
    caption:
      'Direct air uplift from New Delhi IGI Cargo to 12+ countries worldwide.',
    metric: '3–7 Business Days',
    icon: 'air',
  },
] as const;

function ModeIcon({ icon }: { icon: ModeSummary['icon'] }) {
  const cls = 'w-4 h-4 text-[#FF4F00]';
  if (icon === 'truck') return <Truck className={cls} aria-hidden="true" />;
  if (icon === 'sea') return <Anchor className={cls} aria-hidden="true" />;
  return <Plane className={cls} aria-hidden="true" />;
}

export default function OceanJetTransition() {
  const [activeQuoteIdx, setActiveQuoteIdx] = useState(0);
  const activeTestimonial = TESTIMONIALS[activeQuoteIdx];

  return (
    <section
      id="ocean-air"
      aria-label="Multi-Modal Network and Authorized Partners"
      className="relative bg-[#080A0F] text-white py-20 md:py-28 border-t border-white/10 overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Header */}
        <div className="max-w-[660px] mb-12">
          <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[#FF4F00] mb-3">
            <DecryptedText text="TRUSTED PARTNER NETWORK · ROAD · SEA · AIR" />
          </p>
          <BlurText
            as="h2"
            text="Seamless handoff across every carrier."
            highlightWord="carrier."
            className="font-display font-bold text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] tracking-[-0.03em] text-white"
          />
        </div>

        {/* Minimalist 3-Column Transit SLA Pills (text/icon only — motion assets live in ScrollScene) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {MODE_SUMMARIES.map((mode, idx) => (
            <motion.div
              key={mode.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.08 }}
            >
              <SpotlightCard className="p-6 h-full bg-[#0D1017]/95 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2 mb-5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[2px] bg-white/[0.04] border border-white/12 font-mono-tabular text-[10px] uppercase tracking-wider text-white">
                      <ModeIcon icon={mode.icon} />
                      <span>{mode.tag}</span>
                    </span>
                    <span className="px-2.5 py-1 rounded-[2px] bg-[#FF4F00]/15 border border-[#FF4F00]/30 font-mono-tabular text-[10px] font-semibold text-[#FF4F00]">
                      {mode.metric}
                    </span>
                  </div>
                  <h3 className="font-display text-xl font-bold text-white">
                    {mode.title}
                  </h3>
                  <p className="mt-2 text-sm text-white/60 leading-relaxed">
                    {mode.caption}
                  </p>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>

        {/* Scroll-Velocity Reactive Carrier Partners Band */}
        <div
          data-testid="partners-marquee"
          className="mt-16 pt-12 border-t border-white/10"
        >
          <p className="text-center font-mono-tabular text-[11px] uppercase tracking-[0.18em] text-white/45 mb-6">
            Authorized Multi-Carrier Network
          </p>
          <ScrollVelocity baseVelocity={-18} className="py-2">
            <div className="flex items-center gap-4 pr-4">
              {COURIER_PARTNERS.map((partner) => (
                <div
                  key={partner.id}
                  onMouseEnter={() => playTick()}
                  className="inline-flex items-center gap-3 px-4 py-2.5 rounded-[4px] bg-white/[0.03] border border-white/10 hover:border-[#FF4F00]/60 transition-colors"
                >
                  <span className="font-mono-tabular text-[11px] font-bold text-[#FF4F00]">
                    {partner.shortCode}
                  </span>
                  <span className="font-display text-sm font-semibold text-white whitespace-nowrap">
                    {partner.name}
                  </span>
                </div>
              ))}
            </div>
          </ScrollVelocity>
        </div>

        {/* Minimalist Client Quote Strip */}
        <div className="mt-14 max-w-[820px] mx-auto text-center">
          <p className="text-base sm:text-lg text-white/85 leading-relaxed font-normal italic">
            &ldquo;{activeTestimonial.quote}&rdquo;
          </p>
          <p className="mt-4 font-mono-tabular text-xs text-[#FF4F00]">
            {activeTestimonial.name} · {activeTestimonial.company} (
            {activeTestimonial.corridor})
          </p>
          <div className="mt-4 flex items-center justify-center gap-2">
            {TESTIMONIALS.map((t, i) => (
              <button
                key={t.id}
                type="button"
                aria-label={`Read quote from ${t.name}`}
                onClick={() => {
                  playTick();
                  setActiveQuoteIdx(i);
                }}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === activeQuoteIdx
                    ? 'w-7 bg-[#FF4F00]'
                    : 'w-2 bg-white/25 hover:bg-white/50'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
