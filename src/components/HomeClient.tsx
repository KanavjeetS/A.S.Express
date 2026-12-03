'use client';

import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import Navbar from './Navbar';
import HeroHorizon from './HeroHorizon';
import WorldTradeMap from './WorldTradeMap';
import ScrollScene from './ScrollScene';
import ServicesTrack from './ServicesTrack';
import OceanJetTransition from './OceanJetTransition';
import RatesCalculator from './RatesCalculator';
import FaqAccordion from './FaqAccordion';
import ContactHub from './ContactHub';
import {
  AboutView,
  ContactView,
  RatesView,
  ServicesView,
  type ActiveView,
} from './SectionViews';
import Footer from './Footer';
import WhatsAppFloat from './WhatsAppFloat';
import TrackingDrawer from './TrackingDrawer';
import QuoteModal from './QuoteModal';
import { ClickSpark } from './reactbits';
import type { ShipmentRecord } from '@/src/utils/logisticsLogic';

const VALID_VIEWS: readonly ActiveView[] = [
  'home',
  'about',
  'services',
  'rates',
  'contact',
];

function parseHashView(hash: string): ActiveView {
  const clean = hash.replace(/^#/, '').toLowerCase() as ActiveView;
  return VALID_VIEWS.includes(clean) ? clean : 'home';
}

export default function HomeClient() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [activeSection, setActiveSection] = useState<ActiveView>('home');
  const [selectedDestinationId, setSelectedDestinationId] =
    useState<string>('uae');
  const [trackedShipment, setTrackedShipment] = useState<ShipmentRecord | null>(
    null,
  );
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [quoteServiceLabel, setQuoteServiceLabel] = useState<
    string | undefined
  >(undefined);

  // Smooth momentum scroll with Lenis
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    gsap.registerPlugin(ScrollTrigger);

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    // Drive Lenis from GSAP's ticker so smooth scrolling and ScrollTrigger
    // share one animation frame instead of running two competing loops.
    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  // Sync browser back/forward hash navigation
  useEffect(() => {
    const handleHashChange = () => {
      setActiveView(parseHashView(window.location.hash));
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Scroll-spy for floating navbar pill highlight while browsing Home
  useEffect(() => {
    if (activeView !== 'home') return;
    const sections: Array<{ id: string; nav: ActiveView }> = [
      { id: 'home', nav: 'home' },
      { id: 'global-network', nav: 'home' },
      { id: 'services', nav: 'services' },
      { id: 'ocean-air', nav: 'about' },
      { id: 'rates', nav: 'rates' },
      { id: 'contact', nav: 'contact' },
    ];

    const compute = () => {
      const probe = window.innerHeight * 0.42;
      let current: ActiveView = 'home';
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= probe) {
          current = s.nav;
        }
      }
      setActiveSection(current);
    };

    // Coalesce scroll events into at most one measurement per frame.
    let frame = 0;
    const onScroll = () => {
      if (frame !== 0) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        compute();
      });
    };

    compute();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [activeView]);

  const handleOpenQuote = (serviceLabel?: string) => {
    setQuoteServiceLabel(serviceLabel);
    setQuoteModalOpen(true);
  };

  const handleNavigate = (view: ActiveView) => {
    if (view === activeView) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setActiveView(view);
    if (typeof window !== 'undefined') {
      const nextHash = view === 'home' ? '' : `#${view}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(
          null,
          '',
          nextHash || window.location.pathname,
        );
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }
  };

  const handleSelectMapDestination = (id: string) => {
    setSelectedDestinationId(id);
    const el = document.getElementById('rates-calculator');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <ClickSpark sparkColor="#FF4F00" sparkCount={8}>
      <div className="min-h-screen flex flex-col bg-[#06070A] text-white">
        {/* Minimal Glass Floating Navbar */}
        <Navbar
          activeView={activeView}
          activeSection={activeSection}
          onOpenQuote={handleOpenQuote}
          onNavigate={handleNavigate}
        />

        {/* Main 6-Chapter Minimalist Scroll Showcase */}
        <main className="flex-1">
          <AnimatePresence mode="wait" initial={false}>
            {activeView === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                {/* Chapter 1: Full-Screen Spread Title + Quick Track */}
                <HeroHorizon
                  onOpenQuote={handleOpenQuote}
                  onTrackSuccess={(shipment) => setTrackedShipment(shipment)}
                />

                {/* Chapter 2: Scroll-Animated World Trade Map (India Import & Export) */}
                <WorldTradeMap
                  onSelectDestination={handleSelectMapDestination}
                />

                {/* Chapter 2b: Scroll-Cinematic Multi-Modal Fleet (Road / Air / Ocean) */}
                <ScrollScene />

                {/* Chapter 3: 4 Core Services (3D Tilt + Spotlight Bento) */}
                <ServicesTrack onOpenQuote={handleOpenQuote} />

                {/* Chapter 4: Multi-Modal Road / Sea / Air Parallax + Partners */}
                <OceanJetTransition />

                {/* Chapter 5: Simple Live INR Rate Estimator */}
                <RatesCalculator
                  selectedDestinationId={selectedDestinationId}
                  onSelectDestination={setSelectedDestinationId}
                />

                {/* Chapter 6: Quick Answers & Direct Contact */}
                <FaqAccordion />
                <ContactHub />
              </motion.div>
            )}

            {activeView === 'about' && (
              <motion.div
                key="about"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
              >
                <AboutView
                  onNavigate={handleNavigate}
                  onOpenQuote={handleOpenQuote}
                />
              </motion.div>
            )}

            {activeView === 'services' && (
              <motion.div
                key="services"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
              >
                <ServicesView
                  onNavigate={handleNavigate}
                  onOpenQuote={handleOpenQuote}
                />
              </motion.div>
            )}

            {activeView === 'rates' && (
              <motion.div
                key="rates"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
              >
                <RatesView onNavigate={handleNavigate} />
              </motion.div>
            )}

            {activeView === 'contact' && (
              <motion.div
                key="contact"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
              >
                <ContactView onNavigate={handleNavigate} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {/* Minimal Footer */}
        <Footer
          activeView={activeView}
          onOpenQuote={handleOpenQuote}
          onNavigate={handleNavigate}
        />

        {/* Subtle Floating WhatsApp Pill */}
        <WhatsAppFloat />

        {/* Slide-Over AWB Tracking Drawer */}
        <TrackingDrawer
          shipment={trackedShipment}
          onClose={() => setTrackedShipment(null)}
        />

        {/* Interactive INR Rate Estimator & Quote Modal */}
        <QuoteModal
          open={quoteModalOpen}
          initialServiceLabel={quoteServiceLabel}
          onClose={() => setQuoteModalOpen(false)}
        />
      </div>
    </ClickSpark>
  );
}
