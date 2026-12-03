'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import { Menu, Volume2, VolumeX, X, ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import BrandLogo from './BrandLogo';
import { SpecularButton } from './reactbits';
import { NAV_LINKS, type NavItem } from '@/src/data/company';
import {
  isSoundEnabled,
  playTick,
  subscribeSound,
  toggleSound,
} from '@/src/utils/soundEngine';

interface NavbarProps {
  activeView: NavItem['id'];
  activeSection?: NavItem['id'];
  onOpenQuote: (serviceLabel?: string) => void;
  onNavigate: (id: NavItem['id']) => void;
}

export default function Navbar({
  activeView,
  activeSection,
  onOpenQuote,
  onNavigate,
}: NavbarProps) {
  const soundOn = useSyncExternalStore(
    subscribeSound,
    isSoundEnabled,
    () => false,
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    item: NavItem,
  ) => {
    e.preventDefault();
    playTick();
    setMobileMenuOpen(false);
    onNavigate(item.id);
  };

  const handleBrandClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    playTick();
    setMobileMenuOpen(false);
    onNavigate('home');
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 border-b ${
        scrolled
          ? 'bg-[#06070A]/88 backdrop-blur-xl border-white/[0.11] shadow-[0_12px_36px_-18px_rgba(0,0,0,0.9)]'
          : 'bg-[#06070A]/45 backdrop-blur-md border-white/[0.06]'
      }`}
    >
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-[62px] flex items-center justify-between gap-4">
        {/* Brand Logo */}
        <a
          href="#home"
          onClick={handleBrandClick}
          aria-label="AS Express — Home"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF4F00]"
        >
          <BrandLogo variant="dark" />
        </a>

        {/* Architectural Underline Navigation */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-1 h-full"
        >
          {NAV_LINKS.map((item, idx) => {
            const isActive =
              activeView === 'home' && activeSection
                ? activeSection === item.id
                : activeView === item.id;
            return (
              <a
                key={item.id}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(e) => handleLinkClick(e, item)}
                onMouseEnter={() => playTick()}
                className={`relative h-full px-4 inline-flex items-center gap-1.5 font-mono-tabular text-[11px] uppercase tracking-[0.14em] transition-colors whitespace-nowrap ${
                  isActive
                    ? 'text-white font-semibold'
                    : 'text-white/55 hover:text-white'
                }`}
              >
                <span className="text-[9px] text-[#FF4F00]/80">
                  0{idx + 1}
                </span>
                <span>{item.label}</span>
                {isActive && (
                  <motion.span
                    layoutId="nav-active-underline"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-x-3 bottom-0 h-[2px] bg-[#FF4F00]"
                  />
                )}
              </a>
            );
          })}
        </nav>

        {/* Sound Toggle & Architectural Quote Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => toggleSound()}
            aria-pressed={soundOn}
            aria-label={
              soundOn
                ? 'Mute interface sound effects'
                : 'Enable interface sound effects'
            }
            className={`hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-[4px] border transition-colors cursor-pointer ${
              soundOn
                ? 'bg-[#FF4F00]/15 text-[#FF4F00] border-[#FF4F00]/50'
                : 'bg-white/[0.03] text-white/55 border-white/12 hover:text-white hover:border-white/30'
            }`}
            title={soundOn ? 'Sound ON' : 'Sound OFF'}
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4" aria-hidden="true" />
            ) : (
              <VolumeX className="w-4 h-4" aria-hidden="true" />
            )}
          </button>

          <SpecularButton
            type="button"
            variant="primary"
            onClick={() => {
              playTick();
              onOpenQuote();
            }}
            className="hidden sm:inline-flex px-4 py-2 font-mono-tabular text-[11px] uppercase tracking-[0.12em]"
          >
            <span>Get Quote</span>
            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
          </SpecularButton>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => {
              playTick();
              setMobileMenuOpen((prev) => !prev);
            }}
            aria-expanded={mobileMenuOpen}
            aria-label={
              mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-[4px] border border-white/15 bg-white/[0.05] text-white cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Menu className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="md:hidden border-t border-white/10 bg-[#080A10]/96 backdrop-blur-xl px-4 py-4"
          >
            <nav className="flex flex-col gap-1" aria-label="Mobile Navigation">
              {NAV_LINKS.map((item, idx) => {
                const isActive = activeView === item.id;
                return (
                  <a
                    key={item.id}
                    href={item.href}
                    onClick={(e) => handleLinkClick(e, item)}
                    className={`px-3 py-2.5 rounded-[4px] font-mono-tabular text-xs uppercase tracking-[0.12em] flex items-center gap-3 transition-colors ${
                      isActive
                        ? 'bg-[#FF4F00] text-white font-semibold'
                        : 'text-white/75 hover:bg-white/[0.06] hover:text-white'
                    }`}
                  >
                    <span className="opacity-65">0{idx + 1}</span>
                    <span>{item.label}</span>
                  </a>
                );
              })}
            </nav>
            <div className="mt-3 pt-3 border-t border-white/10 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => toggleSound()}
                className="px-3 py-2 rounded-[4px] border border-white/15 text-xs font-mono-tabular text-white/75 cursor-pointer"
              >
                {soundOn ? 'Sound: ON' : 'Sound: OFF'}
              </button>
              <SpecularButton
                type="button"
                variant="primary"
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenQuote();
                }}
                className="px-4 py-2 text-xs uppercase tracking-wider"
              >
                <span>Get Quote</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </SpecularButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
