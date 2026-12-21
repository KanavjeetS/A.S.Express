'use client';

import React, { useRef, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import {
  AlertCircle,
  ArrowDown,
  ArrowUpRight,
  Phone,
  Search,
} from 'lucide-react';
import { COMPANY } from '@/src/data/company';
import {
  lookupShipment,
  type ShipmentRecord,
} from '@/src/utils/logisticsLogic';
import {
  Aurora,
  BlurText,
  CountUp,
  DecryptedText,
  Particles,
  ShinyText,
  SpecularButton,
} from './reactbits';
import { playSnap, playTick } from '@/src/utils/soundEngine';

interface HeroHorizonProps {
  onOpenQuote: (serviceLabel?: string) => void;
  onTrackSuccess: (shipment: ShipmentRecord) => void;
}

export default function HeroHorizon({
  onOpenQuote,
  onTrackSuccess,
}: HeroHorizonProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [awbInput, setAwbInput] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const contentY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.75], [1, 0.2]);

  const handleTrackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const result = lookupShipment(awbInput);
    if (!result.ok) {
      playTick();
      setErrorMessage(result.error);
      return;
    }
    setErrorMessage(null);
    playSnap();
    onTrackSuccess(result.shipment);
  };

  const handleQuickSample = () => {
    setAwbInput('ASE2026DEL');
    setErrorMessage(null);
    const result = lookupShipment('ASE2026DEL');
    if (result.ok) {
      playSnap();
      onTrackSuccess(result.shipment);
    }
  };

  const scrollToMap = () => {
    playTick();
    const el = document.getElementById('global-network');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="home"
      ref={heroRef}
      aria-label="AS Express Global Logistics Title Showcase"
      className="relative min-h-[100svh] w-full bg-[#06070A] text-white flex flex-col justify-between pt-20 pb-8 overflow-hidden"
    >
      {/* Layer 1: WebGL2 Aurora Atmospheric Shader */}
      <Aurora
        colorStops={['#FF4F00', '#0EA5E9', '#F59E0B']}
        speed={0.85}
        blend={0.56}
        amplitude={1.05}
      />

      {/* Layer 2: Interactive Floating Constellation Particles */}
      <Particles count={54} linkDistance={135} className="opacity-70" />

      {/* Layer 3: Subtle Center Vignette for Crisp Typography Contrast */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(6,7,10,0.22)_0%,rgba(6,7,10,0.82)_100%)]"
      />

      {/* Top Architectural Telemetry Bar */}
      <div className="relative z-10 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between font-mono-tabular text-[10px] uppercase tracking-[0.16em] text-white/40 pt-2">
        <span className="inline-flex items-center gap-2">
          <span className="w-1.5 h-1.5 bg-[#FF4F00]" aria-hidden="true" />
          <DecryptedText text="NEW DELHI GATEWAY · EST. 2008" />
        </span>
        <span className="hidden sm:inline">28.6139° N · 77.2090° E</span>
      </div>

      {/* Main Full-Screen Spread Title Composition with Scroll Parallax */}
      <motion.div
        style={{ y: contentY, opacity: contentOpacity }}
        className="relative z-10 max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center text-center my-auto py-8 will-change-transform"
      >
        {/* Full-Screen Spread Monumental Headline */}
        <h1 className="font-display font-bold tracking-[-0.04em] leading-[0.94] text-[clamp(2.9rem,8vw,7.1rem)] max-w-[16ch] mx-auto text-balance">
          <BlurText
            as="span"
            animateOnMount
            text="GLOBAL LOGISTICS"
            className="block text-white"
            stepDelay={0.07}
          />
          <motion.span
            initial={{ opacity: 0, y: 20, filter: 'blur(14px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{
              duration: 0.75,
              delay: 0.22,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="block mt-1"
          >
            <ShinyText className="bg-[linear-gradient(110deg,#FF4F00_25%,#FFB088_50%,#FF4F00_75%)]">
              FROM INDIA.
            </ShinyText>
          </motion.span>
        </h1>

        {/* Clean 1-Line Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="mt-6 text-base sm:text-lg md:text-xl text-white/65 max-w-[54ch] leading-relaxed font-normal"
        >
          Fast air express, ocean freight, and pan-India courier delivery —
          connecting New Delhi with 12+ countries worldwide.
        </motion.p>

        {/* Architectural Command Bar: Quick AWB Track + Quote Action */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.44, ease: [0.16, 1, 0.3, 1] }}
          className="mt-9 w-full max-w-[680px]"
        >
          <form
            onSubmit={handleTrackSubmit}
            noValidate
            aria-label="Quick AWB shipment tracking"
            className="rounded-[4px] bg-[#090C12]/85 border border-white/15 backdrop-blur-xl p-1.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.85)] focus-within:border-[#FF4F00]/80 transition-colors"
          >
            <div className="flex-1 flex items-center gap-3 px-3.5 py-1.5">
              <Search
                className="w-4 h-4 text-[#FF4F00] shrink-0"
                aria-hidden="true"
              />
              <label htmlFor="hero-awb-input" className="sr-only">
                Enter AWB or Tracking ID
              </label>
              <input
                id="hero-awb-input"
                name="awb"
                type="text"
                autoComplete="off"
                aria-invalid={errorMessage ? true : undefined}
                aria-describedby={errorMessage ? 'hero-awb-error' : undefined}
                value={awbInput}
                onChange={(e) => {
                  setAwbInput(e.target.value);
                  if (errorMessage) setErrorMessage(null);
                }}
                placeholder="Enter AWB ID (try ASE2026DEL)"
                className="w-full bg-transparent text-sm font-mono-tabular text-white placeholder:text-white/40 focus:outline-none py-1.5"
              />
            </div>

            <div className="flex items-center gap-1.5">
              <SpecularButton
                type="submit"
                variant="primary"
                className="flex-1 sm:flex-none px-5 py-2.5 font-mono-tabular text-[11px] uppercase tracking-[0.12em]"
              >
                Track
              </SpecularButton>

              <SpecularButton
                type="button"
                variant="glass"
                onClick={() => {
                  playSnap();
                  onOpenQuote();
                }}
                className="flex-1 sm:flex-none px-4 py-2.5 font-mono-tabular text-[11px] uppercase tracking-[0.12em]"
              >
                <span>Quote</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </SpecularButton>
            </div>
          </form>

          {/* Compact Feedback / Quick Sample Row */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-1.5 text-xs">
            {errorMessage ? (
              <p
                id="hero-awb-error"
                role="alert"
                className="inline-flex items-center gap-1.5 text-[#F87171] font-medium"
              >
                <AlertCircle
                  className="w-3.5 h-3.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{errorMessage}</span>
              </p>
            ) : (
              <button
                type="button"
                onClick={handleQuickSample}
                className="font-mono-tabular text-[11px] text-white/55 hover:text-[#FF4F00] transition-colors cursor-pointer"
              >
                SAMPLE AWB:{' '}
                <span className="underline underline-offset-4 decoration-[#FF4F00] text-white/85">
                  ASE2026DEL
                </span>
              </button>
            )}

            <a
              href={COMPANY.phoneHref}
              onClick={() => playTick()}
              className="inline-flex items-center gap-1.5 font-mono-tabular text-[11px] text-white/55 hover:text-white transition-colors"
            >
              <Phone className="w-3 h-3 text-[#FF4F00]" aria-hidden="true" />
              <span>{COMPANY.phone}</span>
            </a>
          </div>
        </motion.div>
      </motion.div>

      {/* Bottom Full-Width Minimal Horizon Telemetry Strip */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.55 }}
        className="relative z-10 max-w-[1360px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-6 border-t border-white/[0.1] flex flex-col sm:flex-row items-center justify-between gap-4"
      >
        <div className="grid grid-cols-2 sm:flex items-center gap-6 sm:gap-10">
          <div>
            <span className="block font-display text-lg sm:text-xl font-bold text-white">
              <CountUp to={18} suffix="+" />
            </span>
            <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/45">
              Years Operating
            </span>
          </div>
          <div>
            <span className="block font-display text-lg sm:text-xl font-bold text-white">
              <CountUp to={12} suffix="+" />
            </span>
            <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/45">
              Global Corridors
            </span>
          </div>
          <div>
            <span className="block font-display text-lg sm:text-xl font-bold text-[#FF4F00]">
              ₹<CountUp to={405} suffix="/kg" />
            </span>
            <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/45">
              Export Starting Rate
            </span>
          </div>
          <div>
            <span className="block font-display text-lg sm:text-xl font-bold text-white">
              24/7
            </span>
            <span className="font-mono-tabular text-[10px] uppercase tracking-wider text-white/45">
              Delhi Dispatch Desk
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={scrollToMap}
          className="group inline-flex items-center gap-2.5 font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-white/65 hover:text-white transition-colors cursor-pointer"
        >
          <span>Explore 3D Trade Globe</span>
          <span className="w-7 h-7 rounded-[4px] border border-white/20 flex items-center justify-center group-hover:border-[#FF4F00] group-hover:bg-[#FF4F00] transition-all">
            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          </span>
        </button>
      </motion.div>
    </section>
  );
}
