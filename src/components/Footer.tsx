'use client';

import React from 'react';
import { ArrowUpRight, Mail, MapPin, Phone } from 'lucide-react';
import BrandLogo from './BrandLogo';
import { SpecularButton } from './reactbits';
import { COMPANY, NAV_LINKS, type NavItem } from '@/src/data/company';
import { playTick } from '@/src/utils/soundEngine';

interface FooterProps {
  activeView: NavItem['id'];
  onOpenQuote: (serviceLabel?: string) => void;
  onNavigate: (id: NavItem['id']) => void;
}

export default function Footer({
  activeView,
  onOpenQuote,
  onNavigate,
}: FooterProps) {
  return (
    <footer className="bg-[#06070A] text-white border-t border-white/[0.09]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo variant="dark" />
            <p className="text-sm text-white/55 max-w-[28ch] leading-relaxed">
              {COMPANY.tagline}. Operating from New Delhi since{' '}
              {COMPANY.founded}.
            </p>
            <SpecularButton
              type="button"
              variant="glass"
              onClick={() => {
                playTick();
                onOpenQuote();
              }}
              className="px-4 py-2 font-mono-tabular text-[11px] uppercase tracking-[0.12em]"
            >
              <span>Calculate Rate</span>
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            </SpecularButton>
          </div>

          {/* Navigation */}
          <div>
            <h2 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-white/45 mb-4">
              Navigation
            </h2>
            <ul className="space-y-2.5 text-sm">
              {NAV_LINKS.map((link) => {
                const isActive = activeView === link.id;
                return (
                  <li key={link.id}>
                    <a
                      href={link.href}
                      onClick={(e) => {
                        e.preventDefault();
                        playTick();
                        onNavigate(link.id);
                      }}
                      className={`transition-colors ${
                        isActive
                          ? 'text-[#FF4F00] font-semibold'
                          : 'text-white/65 hover:text-white'
                      }`}
                    >
                      {link.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Office */}
          <div>
            <h2 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-white/45 mb-4">
              Delhi Hub
            </h2>
            <div className="flex items-start gap-2.5 text-sm text-white/65 leading-relaxed">
              <MapPin
                className="w-4 h-4 text-[#FF4F00] shrink-0 mt-1"
                aria-hidden="true"
              />
              <span>{COMPANY.address}</span>
            </div>
          </div>

          {/* Direct Contact */}
          <div>
            <h2 className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-white/45 mb-4">
              Contact
            </h2>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href={COMPANY.phoneHref}
                  onClick={() => playTick()}
                  className="inline-flex items-center gap-2 font-mono-tabular text-white/75 hover:text-[#FF4F00] transition-colors"
                >
                  <Phone
                    className="w-3.5 h-3.5 text-[#FF4F00]"
                    aria-hidden="true"
                  />
                  <span>{COMPANY.phone}</span>
                </a>
              </li>
              <li>
                <a
                  href={COMPANY.emailHref}
                  onClick={() => playTick()}
                  className="inline-flex items-center gap-2 font-mono-tabular text-white/75 hover:text-[#FF4F00] transition-colors"
                >
                  <Mail
                    className="w-3.5 h-3.5 text-[#FF4F00]"
                    aria-hidden="true"
                  />
                  <span>{COMPANY.email}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-white/[0.09] flex flex-col sm:flex-row items-center justify-between gap-3 font-mono-tabular text-[11px] text-white/40">
          <span>{COMPANY.copyright}</span>
          <span>DELHI · INDIA ⇄ GLOBAL</span>
        </div>
      </div>
    </footer>
  );
}
