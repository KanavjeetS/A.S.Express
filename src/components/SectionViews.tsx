'use client';

import React, { useState } from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { COMPANY, type NavItem } from '@/src/data/company';
import { INTERNATIONAL_RATES } from '@/src/data/rates';
import { COURIER_PARTNERS } from '@/src/data/partners';
import { playTick } from '@/src/utils/soundEngine';
import { Aurora, BlurText, CountUp, SpotlightCard } from './reactbits';
import WorldTradeMap from './WorldTradeMap';
import ServicesTrack from './ServicesTrack';
import OceanJetTransition from './OceanJetTransition';
import RatesCalculator from './RatesCalculator';
import FaqAccordion from './FaqAccordion';
import ContactHub from './ContactHub';

export type ActiveView = NavItem['id'];

interface SectionViewHeaderProps {
  activeView: Exclude<ActiveView, 'home'>;
  eyebrow: string;
  title: string;
  subtitle: string;
  onNavigate: (view: ActiveView) => void;
}

const VIEW_TABS: readonly { id: ActiveView; label: string }[] = [
  { id: 'home', label: 'Full Showcase' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'rates', label: 'Map & Rates' },
  { id: 'contact', label: 'Contact' },
] as const;

function SectionViewHeader({
  activeView,
  eyebrow,
  title,
  subtitle,
  onNavigate,
}: SectionViewHeaderProps) {
  return (
    <div className="relative bg-[#06070A] text-white pt-28 md:pt-32 pb-16 border-b border-white/10 overflow-hidden">
      <Aurora
        colorStops={['#FF4F00', '#0EA5E9', '#F59E0B']}
        speed={0.7}
        blend={0.5}
        amplitude={0.8}
        className="opacity-65"
      />
      <div className="relative z-10 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-white/10">
          <button
            type="button"
            onClick={() => {
              playTick();
              onNavigate('home');
            }}
            className="inline-flex items-center gap-2 font-mono-tabular text-xs uppercase tracking-[0.12em] text-white/70 hover:text-[#FF4F00] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div
            role="tablist"
            aria-label="Switch AS Express view"
            className="flex flex-wrap items-center gap-2"
          >
            {VIEW_TABS.map((tab) => {
              const isCurrent = tab.id === activeView;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => {
                    playTick();
                    onNavigate(tab.id);
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                    isCurrent
                      ? 'bg-[#FF4F00] text-white border-[#FF4F00]'
                      : 'bg-white/[0.04] text-white/70 border-white/12 hover:border-white/30 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-10 max-w-[780px]">
          <p className="font-mono-tabular text-xs uppercase tracking-[0.16em] text-[#FF4F00]">
            {eyebrow}
          </p>
          <BlurText
            as="h1"
            animateOnMount
            text={title}
            className="mt-3 font-display font-bold text-[clamp(2.2rem,5vw,4rem)] leading-[0.98] tracking-[-0.03em] text-white"
          />
          <p className="mt-4 text-base sm:text-lg text-white/65 leading-relaxed max-w-[56ch]">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
}

export function AboutView({
  onNavigate,
  onOpenQuote,
}: {
  onNavigate: (view: ActiveView) => void;
  onOpenQuote: (serviceLabel?: string) => void;
}) {
  return (
    <div data-testid="view-about" className="bg-[#06070A] text-white">
      <SectionViewHeader
        activeView="about"
        eyebrow={`ABOUT AS EXPRESS · EST. ${COMPANY.founded}`}
        title="Built in New Delhi. Connected worldwide."
        subtitle="Since 2008, AS Express has simplified domestic, air, sea, and customs-cleared shipping for Indian businesses and families."
        onNavigate={onNavigate}
      />

      <section
        aria-label="AS Express heritage metrics"
        className="py-16 border-b border-white/10"
      >
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            { num: COMPANY.founded, suffix: '', label: 'Founded in New Delhi' },
            {
              num: INTERNATIONAL_RATES.length,
              suffix: '+',
              label: 'Direct Global Lanes',
            },
            {
              num: COURIER_PARTNERS.length,
              suffix: '',
              label: 'Tier-1 Carrier Partners',
            },
            { num: 16, suffix: '', label: 'Core Capabilities' },
          ].map((stat) => (
            <SpotlightCard key={stat.label} className="p-6">
              <span className="block font-display text-3xl sm:text-4xl font-bold text-white">
                <CountUp
                  to={stat.num}
                  suffix={stat.suffix}
                  formatLocale={false}
                />
              </span>
              <span className="mt-1.5 block text-xs sm:text-sm text-white/55">
                {stat.label}
              </span>
            </SpotlightCard>
          ))}
        </div>
      </section>

      <OceanJetTransition />

      <div className="py-12 text-center">
        <button
          type="button"
          onClick={() => {
            playTick();
            onOpenQuote();
          }}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#FF4F00] text-white text-sm font-semibold hover:bg-[#FF5F17] transition-colors cursor-pointer"
        >
          <span>Get an Instant Quote</span>
          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export function ServicesView({
  onNavigate,
  onOpenQuote,
}: {
  onNavigate: (view: ActiveView) => void;
  onOpenQuote: (serviceLabel?: string) => void;
}) {
  return (
    <div data-testid="view-services" className="bg-[#06070A] text-white">
      <SectionViewHeader
        activeView="services"
        eyebrow="SERVICES · 04 PILLARS"
        title="Domestic, international, e-commerce & critical cargo."
        subtitle="Simple, reliable logistics managed from one dedicated Sarai Jullena hub in New Delhi."
        onNavigate={onNavigate}
      />
      <ServicesTrack onOpenQuote={onOpenQuote} />
      <FaqAccordion />
    </div>
  );
}

export function RatesView({
  onNavigate,
}: {
  onNavigate: (view: ActiveView) => void;
}) {
  const [selectedId, setSelectedId] = useState('uae');
  return (
    <div data-testid="view-rates" className="bg-[#06070A] text-white">
      <SectionViewHeader
        activeView="rates"
        eyebrow="GLOBAL CORRIDORS & RATES"
        title="Transparent INR/kg shipping worldwide."
        subtitle="Explore our animated India import/export map and estimate your parcel rate instantly."
        onNavigate={onNavigate}
      />
      <WorldTradeMap
        onSelectDestination={(id) => {
          setSelectedId(id);
          const el = document.getElementById('rates-calculator');
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }}
      />
      <RatesCalculator
        selectedDestinationId={selectedId}
        onSelectDestination={setSelectedId}
      />
      <FaqAccordion />
    </div>
  );
}

export function ContactView({
  onNavigate,
}: {
  onNavigate: (view: ActiveView) => void;
}) {
  return (
    <div data-testid="view-contact" className="bg-[#06070A] text-white">
      <SectionViewHeader
        activeView="contact"
        eyebrow={`NEW DELHI DISPATCH · ${COMPANY.hubCode}`}
        title="Connect with our operations desk."
        subtitle="Book a doorstep pickup across Delhi NCR, ask about customs clearance, or set up a business account."
        onNavigate={onNavigate}
      />
      <ContactHub />
      <FaqAccordion />
    </div>
  );
}
