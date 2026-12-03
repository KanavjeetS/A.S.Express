'use client';

import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronLeft,
  ChevronRight,
  Quote,
  Star,
} from 'lucide-react';
import { COURIER_PARTNERS } from '@/src/data/partners';
import { TESTIMONIALS } from '@/src/data/testimonials';
import { getNextSlideIndex } from '@/src/utils/logisticsLogic';
import { playSnap, playTick } from '@/src/utils/soundEngine';

export default function PartnersTestimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const total = TESTIMONIALS.length;
  const activeTestimonial = TESTIMONIALS[activeIndex];

  const handleStep = (delta: 1 | -1) => {
    playSnap();
    setDirection(delta);
    setActiveIndex((prev) => getNextSlideIndex(prev, delta, total));
  };

  const handleSelectIndex = (targetIdx: number) => {
    if (targetIdx === activeIndex) return;
    playSnap();
    setDirection(targetIdx > activeIndex ? 1 : -1);
    setActiveIndex(targetIdx);
  };

  return (
    <section
      id="partners-testimonials"
      aria-label="Courier Partners and Client Testimonials"
      className="relative bg-[#FFFFFF] text-[#0A0B0E] pt-28 md:pt-36 pb-20 md:pb-28 scroll-mt-20 border-t border-[#0A0B0E]/10 overflow-x-clip"
    >
      {/* PART A: Seamless Infinite Horizontal Courier Partners Marquee */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono-tabular text-xs font-medium uppercase tracking-[0.14em] text-[#FF4F00]">
              06 · Authorized Carrier Network
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-bold text-[#0A0B0E] tracking-[-0.03em]">
              GLOBAL &amp; DOMESTIC COURIER PARTNERS
            </h2>
          </div>
          <p className="font-mono-tabular text-xs text-[#6B7280]">
            05 TIER-1 NETWORK INTEGRATIONS
          </p>
        </div>
      </div>

      {/* Marquee Track with Soft Left & Right Edge Masks */}
      <div
        data-testid="partners-marquee"
        className="relative w-full overflow-hidden py-4 border-y border-[#0A0B0E]/10 bg-[#F9F8F6]/60"
      >
        {/* Left & Right Soft Edge Masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 w-16 sm:w-32 bg-gradient-to-r from-[#FFFFFF] via-[#FFFFFF]/80 to-transparent z-10"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-16 sm:w-32 bg-gradient-to-l from-[#FFFFFF] via-[#FFFFFF]/80 to-transparent z-10"
        />

        <div className="flex w-max animate-marquee">
          {[0, 1].map((dupIndex) => (
            <div
              key={dupIndex}
              aria-hidden={dupIndex === 1}
              className="flex items-center gap-5 pr-5 shrink-0"
            >
              {COURIER_PARTNERS.map((partner) => (
                <div
                  key={`${dupIndex}-${partner.id}`}
                  onMouseEnter={() => playTick()}
                  className="group px-6 py-4 bg-white border border-[#0A0B0E]/12 hover:border-[#0A0B0E] hover:shadow-[4px_4px_0px_#FF4F00] transition-all duration-150 flex items-center gap-4 shrink-0 cursor-default"
                >
                  <span className="font-mono-tabular text-[11px] font-medium px-2 py-1 bg-[#F9F8F6] border border-[#0A0B0E]/12 text-[#6B7280] group-hover:bg-[#FF4F00] group-hover:text-white group-hover:border-[#FF4F00] transition-colors">
                    {partner.shortCode}
                  </span>
                  <div>
                    <span className="block font-display text-lg font-bold tracking-tight text-[#0A0B0E]/75 group-hover:text-[#0A0B0E] transition-colors whitespace-nowrap">
                      {partner.name}
                    </span>
                    <span className="block text-[11px] text-[#6B7280] whitespace-nowrap">
                      {partner.networkFocus}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* PART B: Editorial Swiss Testimonial Slider */}
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mt-20 md:mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left Editorial Intro & Controls (4 cols) */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <p className="font-mono-tabular text-xs font-medium uppercase tracking-[0.14em] text-[#FF4F00]">
                Client Dispatches · Verified Accounts
              </p>
              <h3 className="mt-3 font-display font-bold text-3xl sm:text-4xl text-[#0A0B0E] leading-[1.03] tracking-[-0.03em] text-balance">
                TRUSTED BY TEAMS THAT SHIP EVERY WEEK.
              </h3>
              <p className="mt-4 text-sm sm:text-base text-[#4B5563] leading-relaxed">
                From precision B2B electronics and bespoke apparel exports to
                multi-city procurement teams operating across Delhi NCR.
              </p>
            </div>

            {/* Slider Controls & Square Pagination Buttons (□ □ ■) */}
            <div className="mt-8 pt-6 border-t border-[#0A0B0E]/12 flex items-center justify-between gap-4">
              {/* Square Pagination Indicators */}
              <div
                role="tablist"
                aria-label="Select client testimonial"
                className="flex items-center gap-2.5"
              >
                {TESTIMONIALS.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={`Show testimonial from ${item.name} (${item.company})`}
                      data-testid={`testimonial-dot-${idx}`}
                      onClick={() => handleSelectIndex(idx)}
                      className={`w-4 h-4 border transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F00] ${
                        isActive
                          ? 'bg-[#0A0B0E] border-[#0A0B0E] shadow-[2px_2px_0px_#FF4F00]'
                          : 'bg-white border-[#0A0B0E]/40 hover:border-[#0A0B0E]'
                      }`}
                    />
                  );
                })}
                <span className="ml-2 font-mono-tabular text-xs text-[#6B7280]">
                  0{activeIndex + 1} / 0{total}
                </span>
              </div>

              {/* Prev / Next Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleStep(-1)}
                  aria-label="Previous testimonial"
                  className="w-10 h-10 bg-white border border-[#0A0B0E] text-[#0A0B0E] hover:bg-[#0A0B0E] hover:text-white transition-colors inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F00]"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => handleStep(1)}
                  aria-label="Next testimonial"
                  className="w-10 h-10 bg-[#0A0B0E] border border-[#0A0B0E] text-white hover:bg-[#FF4F00] hover:border-[#FF4F00] transition-colors inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F00]"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Warm Obsidian / Orange-Accented Editorial Quote Card (8 cols) */}
          <div className="lg:col-span-8">
            <div
              data-testid="testimonial-card"
              className="relative bg-[#0A0B0E] text-white border border-[#0A0B0E] shadow-[6px_6px_0px_#FF4F00] p-7 sm:p-10 md:p-12 overflow-hidden min-h-[340px] flex flex-col justify-between"
            >
              {/* Oversized Outline Quote Icon */}
              <Quote
                aria-hidden="true"
                strokeWidth={1.15}
                className="w-14 h-14 sm:w-16 sm:h-16 text-[#FF4F00]/35 absolute top-6 right-6 sm:top-8 sm:right-8 pointer-events-none"
              />

              {/* Top Rating & Corridor Meta */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-white/12">
                <div
                  className="inline-flex items-center gap-1"
                  aria-label="Rated 5 out of 5 stars"
                >
                  {[0, 1, 2, 3, 4].map((starIdx) => (
                    <Star
                      key={starIdx}
                      className="w-4 h-4 fill-[#F59E0B] text-[#F59E0B]"
                      aria-hidden="true"
                    />
                  ))}
                  <span className="ml-2 font-mono-tabular text-xs text-white/70">
                    5.0 VERIFIED
                  </span>
                </div>
                <span className="font-mono-tabular text-[11px] uppercase tracking-[0.12em] text-[#FF4F00]">
                  {activeTestimonial.corridor}
                </span>
              </div>

              {/* Animated Horizontal Slide Quote Body */}
              <div className="relative z-10 my-7 min-h-[120px] flex items-center">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.blockquote
                    key={activeTestimonial.id}
                    initial={{ opacity: 0, x: direction * 28 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: direction * -28 }}
                    transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-xl sm:text-2xl md:text-[26px] font-semibold leading-[1.32] tracking-[-0.02em] text-white"
                  >
                    &ldquo;{activeTestimonial.quote}&rdquo;
                  </motion.blockquote>
                </AnimatePresence>
              </div>

              {/* Author Footer with Clean Monogram Badge (RM, NS, AV) */}
              <div className="relative z-10 pt-6 border-t border-white/12 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div
                    data-testid="testimonial-monogram"
                    aria-hidden="true"
                    className="w-12 h-12 bg-[#FF4F00] text-[#0A0B0E] font-display font-bold text-base tracking-tight flex items-center justify-center border border-white/15 shrink-0"
                  >
                    {activeTestimonial.monogram}
                  </div>
                  <div>
                    <p
                      data-testid="testimonial-author"
                      className="font-display text-base sm:text-lg font-bold text-white leading-tight"
                    >
                      {activeTestimonial.name}
                    </p>
                    <p className="text-xs sm:text-sm text-white/65 mt-0.5">
                      {activeTestimonial.role}, {activeTestimonial.company}
                    </p>
                  </div>
                </div>

                <span className="hidden sm:inline-block font-mono-tabular text-[11px] text-white/45">
                  AS EXPRESS CLIENT
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
