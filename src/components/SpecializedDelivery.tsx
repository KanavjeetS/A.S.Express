'use client';

import React, { useState } from 'react';
import { ArrowUpRight, ShieldAlert } from 'lucide-react';
import { buildWhatsAppUrl } from '@/src/data/company';
import { playTick } from '@/src/utils/soundEngine';

interface SpecializedDeliveryProps {
  onOpenQuote: (serviceLabel?: string) => void;
}

const GUARANTEES: readonly {
  title: string;
  detail: string;
}[] = [
  {
    title: 'Medical & Pharmaceutical Cold-Chain',
    detail:
      'Temperature-monitored clinical samples, surgical kits, and urgent pharma dispatches with priority airport clearance.',
  },
  {
    title: 'Legal & Confidential Documents',
    detail:
      'Tamper-evident sealed dossiers, embassy filings, and court briefs moved under strict chain-of-custody sign-offs.',
  },
  {
    title: 'Fragile & High-Value Cargo',
    detail:
      'Custom multi-wall cushioning, shock-watch labeling, and dedicated handling for electronics, optics, and prototypes.',
  },
  {
    title: 'Guaranteed Priority Transit',
    detail:
      'First-flight-out routing from New Delhi IGI Cargo with proactive WhatsApp milestone alerts from pickup to POD.',
  },
] as const;

export default function SpecializedDelivery({
  onOpenQuote,
}: SpecializedDeliveryProps) {
  const [droneError, setDroneError] = useState(false);

  return (
    <section
      id="specialized"
      aria-label="Emergency and Specialized Delivery"
      className="relative bg-[#F9F8F6] text-[#0A0B0E] py-20 md:py-28 border-t border-[#0A0B0E]/12 overflow-x-clip"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Editorial Column (7 cols) */}
          <div className="lg:col-span-7">
            <p className="font-mono-tabular text-xs font-medium uppercase tracking-[0.14em] text-[#FF4F00]">
              07 · Critical Dispatch &amp; Chain-of-Custody
            </p>

            <h2 className="mt-3 font-display font-bold text-[clamp(2.2rem,4.3vw,3.7rem)] leading-[0.98] tracking-[-0.03em] text-[#0A0B0E] text-balance">
              EMERGENCY &amp; SPECIALIZED DELIVERY
            </h2>

            <p className="mt-4 text-base text-[#4B5563] leading-relaxed max-w-[54ch]">
              When a consignment cannot afford standard hub queues, our Sarai
              Jullena critical desk assigns dedicated line-haul routing, custom
              protective crating, and verified hand-to-hand delivery.
            </p>

            {/* 4 Dash-Prefixed Guarantees */}
            <ul
              aria-label="Specialized delivery guarantees"
              className="mt-8 border-t border-[#0A0B0E]/12 divide-y divide-[#0A0B0E]/12"
            >
              {GUARANTEES.map((item) => (
                <li
                  key={item.title}
                  className="py-4 sm:py-5 group flex flex-col sm:flex-row sm:items-baseline gap-1.5 sm:gap-4"
                >
                  <div className="flex items-baseline gap-2.5 sm:w-[46%] shrink-0">
                    <span
                      aria-hidden="true"
                      className="font-mono-tabular text-[#FF4F00] font-semibold"
                    >
                      —
                    </span>
                    <h3 className="font-display text-base sm:text-lg font-bold text-[#0A0B0E] group-hover:text-[#FF4F00] transition-colors">
                      {item.title}
                    </h3>
                  </div>
                  <p className="text-sm text-[#4B5563] leading-relaxed pl-5 sm:pl-0">
                    {item.detail}
                  </p>
                </li>
              ))}
            </ul>

            {/* Primary & Direct Emergency Desk Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => {
                  playTick();
                  onOpenQuote('Emergency & Specialized Delivery');
                }}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#0A0B0E] text-white text-sm font-semibold border border-[#0A0B0E] shadow-[4px_4px_0px_#FF4F00] hover:bg-[#FF4F00] hover:border-[#FF4F00] hover:shadow-[4px_4px_0px_#0A0B0E] active:translate-x-[1px] active:translate-y-[1px] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F00]"
              >
                <span>Schedule Critical Dispatch</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <a
                href={buildWhatsAppUrl(
                  'Hello AS Express, I need urgent assistance for an Emergency / Specialized Delivery from New Delhi.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playTick()}
                className="inline-flex items-center gap-2 px-5 py-3.5 bg-white text-[#0A0B0E] text-sm font-semibold border border-[#0A0B0E] hover:bg-[#0A0B0E] hover:text-white transition-colors"
              >
                <span>Priority WhatsApp Desk</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          {/* Right Column: Floating Isometric Drone Illustration with mix-blend-multiply (5 cols) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
            <div className="relative w-full max-w-[440px] py-6 flex flex-col items-center">
              {/* Subtle Architectural Framing Corner Ticks */}
              <div
                aria-hidden="true"
                className="absolute inset-0 border border-[#0A0B0E]/10 bg-swiss-grid pointer-events-none"
              />
              <div
                aria-hidden="true"
                className="absolute top-3 left-3 font-mono-tabular text-[10px] uppercase tracking-[0.12em] text-[#6B7280]"
              >
                PRIORITY AIR · SPEC-07
              </div>
              <div
                aria-hidden="true"
                className="absolute top-3 right-3 font-mono-tabular text-[10px] uppercase tracking-[0.12em] text-[#FF4F00]"
              >
                CHAIN VERIFIED
              </div>

              {/* Floating Drone Asset */}
              <div className="relative z-10 w-[86%] max-w-[360px] py-10 animate-float-slow select-none">
                {!droneError ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src="/assets/drone-iso.jpg"
                    alt="Isometric autonomous express courier drone carrying a signal-orange priority parcel"
                    referrerPolicy="no-referrer"
                    onError={() => setDroneError(true)}
                    className="w-full h-auto block mix-blend-multiply contrast-[1.04]"
                  />
                ) : (
                  <div className="aspect-[4/3] bg-white border border-[#0A0B0E] shadow-editorial flex flex-col items-center justify-center p-6 text-center">
                    <ShieldAlert
                      className="w-10 h-10 text-[#FF4F00] mb-3"
                      aria-hidden="true"
                    />
                    <span className="font-display font-bold text-sm uppercase tracking-wider text-[#0A0B0E]">
                      Priority Dispatch Payload
                    </span>
                    <span className="font-mono-tabular text-xs text-[#6B7280] mt-1">
                      DEL HUB · SEALED CHAIN OF CUSTODY
                    </span>
                  </div>
                )}
              </div>

              {/* Subtle Ground Shadow Directly Under Floating Drone */}
              <div
                aria-hidden="true"
                className="w-40 h-3 rounded-full bg-[#0A0B0E]/10 blur-md -mt-4 mb-5"
              />

              {/* Bottom Telemetry Spec Strip */}
              <div className="relative z-10 w-full px-4 pb-3 flex items-center justify-between text-[11px] font-mono-tabular text-[#6B7280] border-t border-[#0A0B0E]/10 pt-3">
                <span>DISPATCH SLA: SAME-DAY NCR</span>
                <span className="text-[#0A0B0E] font-medium">24/7 ESCALATION</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
