'use client';

import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Clock,
  MapPin,
  Package,
  Truck,
  X,
} from 'lucide-react';
import type { ShipmentRecord } from '@/src/utils/logisticsLogic';
import { buildWhatsAppUrl } from '@/src/data/company';
import { playSnap, playTick } from '@/src/utils/soundEngine';
import { useDialogFocus } from '@/src/utils/useDialogFocus';

interface TrackingDrawerProps {
  shipment: ShipmentRecord | null;
  onClose: () => void;
}

export default function TrackingDrawer({
  shipment,
  onClose,
}: TrackingDrawerProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(shipment !== null, dialogRef);

  useEffect(() => {
    if (!shipment) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playSnap();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shipment, onClose]);

  return (
    <AnimatePresence>
      {shipment && (
        <div
          className="fixed inset-0 z-[70] flex justify-end"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="tracking-drawer-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => {
              playSnap();
              onClose();
            }}
            className="fixed inset-0 bg-[#0A0B0E]/65 backdrop-blur-xs"
          />

          {/* Slide-over Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[520px] h-full bg-[#F9F8F6] text-[#0A0B0E] border-l border-[#0A0B0E]/20 shadow-2xl flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="px-6 py-5 bg-[#0A0B0E] text-white flex items-start justify-between gap-4 border-b border-white/10">
              <div>
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#FF4F00]">
                  AWB Live Telemetry · {shipment.corridorCode}
                </p>
                <h2
                  id="tracking-drawer-title"
                  className="font-mono-tabular text-2xl font-medium tracking-tight mt-1"
                >
                  {shipment.awb}
                </h2>
                <p className="text-xs text-white/70 mt-1">
                  {shipment.currentStageLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSnap();
                  onClose();
                }}
                aria-label="Close tracking drawer"
                className="w-9 h-9 inline-flex items-center justify-center border border-white/20 text-white hover:bg-[#FF4F00] hover:border-[#FF4F00] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Shipment Metadata Grid */}
            <div className="px-6 py-4 bg-white border-b border-[#0A0B0E]/12 grid grid-cols-2 gap-4 text-xs">
              <div>
                <span className="block text-[10px] font-mono-tabular uppercase tracking-wider text-[#6B7280]">
                  Origin Gateway
                </span>
                <span className="font-medium text-[#0A0B0E] mt-0.5 block">
                  {shipment.origin}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-mono-tabular uppercase tracking-wider text-[#6B7280]">
                  Destination
                </span>
                <span className="font-medium text-[#0A0B0E] mt-0.5 block">
                  {shipment.destination}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-mono-tabular uppercase tracking-wider text-[#6B7280]">
                  Carrier &amp; Mode
                </span>
                <span className="font-medium text-[#0A0B0E] mt-0.5 block">
                  {shipment.carrierPartner} · {shipment.serviceType}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-mono-tabular uppercase tracking-wider text-[#6B7280]">
                  Chargeable Weight / ETA
                </span>
                <span className="font-mono-tabular font-medium text-[#0A0B0E] mt-0.5 block">
                  {shipment.weightKg.toFixed(1)} kg ·{' '}
                  {shipment.estimatedDelivery}
                </span>
              </div>
            </div>

            {/* Animated 5-Step Milestone Timeline */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="font-display text-sm font-bold uppercase tracking-[0.08em] text-[#0A0B0E]">
                  5-Step Consignment Timeline
                </h3>
                <span className="font-mono-tabular text-[11px] text-[#6B7280]">
                  Sarai Jullena Sync
                </span>
              </div>

              <ol className="relative space-y-5">
                {shipment.milestones.map((milestone, idx) => {
                  const isCompleted = milestone.status === 'completed';
                  const isCurrent = milestone.status === 'current';
                  const isLast = idx === shipment.milestones.length - 1;

                  return (
                    <motion.li
                      key={milestone.id}
                      initial={{ opacity: 0, x: 16 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{
                        duration: 0.28,
                        delay: 0.08 + idx * 0.07,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                      className="relative pl-10"
                    >
                      {/* Connector Line */}
                      {!isLast && (
                        <span
                          aria-hidden="true"
                          className={`absolute left-[13px] top-7 bottom-[-24px] w-[2px] ${
                            isCompleted ? 'bg-[#0A0B0E]' : 'bg-[#0A0B0E]/15'
                          }`}
                        />
                      )}

                      {/* Step Node */}
                      <span
                        aria-hidden="true"
                        className={`absolute left-0 top-0.5 w-7 h-7 flex items-center justify-center border text-xs font-mono-tabular font-medium ${
                          isCompleted
                            ? 'bg-[#0A0B0E] border-[#0A0B0E] text-white'
                            : isCurrent
                              ? 'bg-[#FF4F00] border-[#FF4F00] text-white shadow-[2px_2px_0px_#0A0B0E]'
                              : 'bg-white border-[#0A0B0E]/20 text-[#6B7280]'
                        }`}
                      >
                        {isCompleted ? (
                          <Check className="w-3.5 h-3.5" />
                        ) : isCurrent ? (
                          <Truck className="w-3.5 h-3.5" />
                        ) : (
                          <span>0{milestone.step}</span>
                        )}
                      </span>

                      <div
                        className={`p-3.5 border transition-colors ${
                          isCurrent
                            ? 'bg-white border-[#0A0B0E] shadow-[3px_3px_0px_#FF4F00]'
                            : isCompleted
                              ? 'bg-white border-[#0A0B0E]/15'
                              : 'bg-[#F9F8F6] border-[#0A0B0E]/10 opacity-75'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-display text-sm font-bold text-[#0A0B0E]">
                            {milestone.step}. {milestone.title}
                          </span>
                          <span
                            className={`font-mono-tabular text-[11px] inline-flex items-center gap-1 ${
                              isCurrent
                                ? 'text-[#FF4F00] font-semibold'
                                : 'text-[#6B7280]'
                            }`}
                          >
                            <Clock className="w-3 h-3" aria-hidden="true" />
                            {milestone.timestamp}
                          </span>
                        </div>
                        <p className="mt-1 text-xs font-medium text-[#0A0B0E]/80 inline-flex items-center gap-1">
                          <MapPin
                            className="w-3 h-3 text-[#FF4F00] shrink-0"
                            aria-hidden="true"
                          />
                          <span>{milestone.location}</span>
                        </p>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#6B7280]">
                          {milestone.detail}
                        </p>
                      </div>
                    </motion.li>
                  );
                })}
              </ol>
            </div>

            {/* Footer Action */}
            <div className="px-6 py-4 bg-white border-t border-[#0A0B0E]/12 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-[#6B7280]">
                <Package
                  className="w-4 h-4 text-[#FF4F00] shrink-0"
                  aria-hidden="true"
                />
                <span>Need customs or POD copy for {shipment.awb}?</span>
              </div>
              <a
                href={buildWhatsAppUrl(
                  `Hello AS Express, I am inquiring about shipment AWB ${shipment.awb} (${shipment.corridorCode}).`,
                )}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playTick()}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-[#0A0B0E] text-white text-xs font-semibold shadow-[3px_3px_0px_#FF4F00] hover:bg-[#FF4F00] hover:shadow-[3px_3px_0px_#0A0B0E] transition-all whitespace-nowrap shrink-0"
              >
                <span>WhatsApp Support</span>
                <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
