'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  Globe,
  PackageCheck,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import { SERVICE_PILLARS, type ServiceIconKey } from '@/src/data/services';
import {
  BlurText,
  DecryptedText,
  SpotlightCard,
  TiltedCard,
  Topography,
} from './reactbits';
import { playSnap, playTick } from '@/src/utils/soundEngine';

interface ServicesTrackProps {
  onOpenQuote: (serviceLabel?: string) => void;
}

function PillarIcon({ icon }: { icon: ServiceIconKey }) {
  const cls = 'w-5 h-5 text-[#FF4F00]';
  switch (icon) {
    case 'truck':
      return <Truck className={cls} aria-hidden="true" />;
    case 'globe':
      return <Globe className={cls} aria-hidden="true" />;
    case 'package':
      return <PackageCheck className={cls} aria-hidden="true" />;
    case 'shield':
      return <ShieldAlert className={cls} aria-hidden="true" />;
  }
}

export default function ServicesTrack({ onOpenQuote }: ServicesTrackProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleCard = (id: string) => {
    playSnap();
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="services"
      aria-label="Core Logistics Services"
      className="relative bg-[#06070A] text-white py-24 md:py-32 border-t border-white/10 overflow-hidden"
    >
      {/* Subtle Animated Topographic Wave Lines */}
      <Topography className="opacity-55" />

      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Minimalist Section Header */}
        <div className="max-w-[660px] mb-12 md:mb-16">
          <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[#FF4F00] mb-3">
            <DecryptedText text="SERVICES · 04 CORE PILLARS" />
          </p>
          <BlurText
            as="h2"
            text="Everything you need to ship, simplified."
            highlightWord="simplified."
            className="font-display font-bold text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] tracking-[-0.03em] text-white"
          />
          <p className="mt-3 text-sm sm:text-base text-white/60 max-w-[50ch]">
            Select any service below to explore its capabilities or get an
            instant dispatch quote.
          </p>
        </div>

        {/* Clean 2x2 Bento Grid with 3D Tilt + Cursor Spotlight */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICE_PILLARS.map((pillar, idx) => {
            const isOpen = expandedId === pillar.id;
            return (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.08,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <TiltedCard maxTilt={4} scaleOnHover={1.01} className="h-full">
                  <SpotlightCard
                    data-testid={`service-card-${pillar.id}`}
                    className="p-6 sm:p-8 flex flex-col justify-between h-full"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-4">
                        <div className="w-10 h-10 rounded-[4px] bg-white/[0.04] border border-white/12 flex items-center justify-center">
                          <PillarIcon icon={pillar.icon} />
                        </div>
                        <span className="px-2.5 py-1 rounded-[2px] bg-white/[0.04] border border-white/10 font-mono-tabular text-[10px] uppercase tracking-wider text-white/75">
                          {pillar.slaHighlight}
                        </span>
                      </div>

                      <h3 className="mt-6 font-display text-2xl font-bold text-white tracking-tight">
                        {pillar.title}
                      </h3>
                      <p className="mt-2.5 text-sm text-white/65 leading-relaxed">
                        {pillar.description}
                      </p>

                      {/* Clean Expandable Capabilities */}
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{
                              duration: 0.26,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            className="overflow-hidden"
                          >
                            <ul className="mt-5 pt-5 border-t border-white/10 space-y-3">
                              {pillar.subServices.map((sub) => (
                                <li
                                  key={sub.title}
                                  className="flex items-start gap-2.5"
                                >
                                  <span
                                    aria-hidden="true"
                                    className="w-1.5 h-1.5 rounded-full bg-[#FF4F00] mt-2 shrink-0"
                                  />
                                  <div>
                                    <p className="text-xs font-semibold text-white">
                                      {sub.title}
                                    </p>
                                    <p className="text-xs text-white/55 mt-0.5 leading-relaxed">
                                      {sub.detail}
                                    </p>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Card Footer Actions */}
                    <div className="mt-6 pt-5 border-t border-white/10 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => toggleCard(pillar.id)}
                        aria-expanded={isOpen}
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-white/75 hover:text-white transition-colors cursor-pointer"
                      >
                        <span>{isOpen ? 'Less details' : 'View details'}</span>
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#FF4F00]' : ''
                          }`}
                          aria-hidden="true"
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          playTick();
                          onOpenQuote(pillar.title);
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[4px] bg-white/[0.05] hover:bg-[#FF4F00] border border-white/15 hover:border-[#FF4F00] font-mono-tabular text-[11px] uppercase tracking-wider font-semibold text-white transition-all cursor-pointer"
                      >
                        <span>Book / Quote</span>
                        <ArrowUpRight
                          className="w-3.5 h-3.5"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </SpotlightCard>
                </TiltedCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
