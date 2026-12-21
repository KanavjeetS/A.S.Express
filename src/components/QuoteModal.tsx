'use client';

import React, { useEffect, useRef, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Calculator, Scale, X } from 'lucide-react';
import { INTERNATIONAL_RATES } from '@/src/data/rates';
import { calculateQuote } from '@/src/utils/logisticsLogic';
import { playSnap, playTick } from '@/src/utils/soundEngine';
import { useDialogFocus } from '@/src/utils/useDialogFocus';

interface QuoteModalProps {
  open: boolean;
  initialServiceLabel?: string;
  onClose: () => void;
}

export default function QuoteModal({
  open,
  initialServiceLabel,
  onClose,
}: QuoteModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  useDialogFocus(open, dialogRef);

  const [destinationId, setDestinationId] = useState<string>('uae');
  const [weightKg, setWeightKg] = useState<number>(5);
  const [lengthCm, setLengthCm] = useState<string>('');
  const [widthCm, setWidthCm] = useState<string>('');
  const [heightCm, setHeightCm] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playSnap();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  const quote = useMemo(
    () =>
      calculateQuote({
        destinationId,
        actualWeightKg: weightKg,
        lengthCm: Number(lengthCm) || 0,
        widthCm: Number(widthCm) || 0,
        heightCm: Number(heightCm) || 0,
        serviceLabel: initialServiceLabel,
      }),
    [destinationId, weightKg, lengthCm, widthCm, heightCm, initialServiceLabel],
  );

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4"
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="quote-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            onClick={() => {
              playSnap();
              onClose();
            }}
            className="fixed inset-0 bg-[#0A0B0E]/70 backdrop-blur-xs"
          />

          {/* Modal Surface */}
          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-[680px] max-h-[90vh] overflow-y-auto bg-[#F9F8F6] text-[#0A0B0E] border border-[#0A0B0E] shadow-[6px_6px_0px_#FF4F00]"
          >
            {/* Top Bar */}
            <div className="px-6 py-5 bg-[#0A0B0E] text-white flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tabular text-[11px] uppercase tracking-[0.14em] text-[#FF4F00]">
                  AS Express · Instant INR Corridor Estimator
                </p>
                <h2
                  id="quote-modal-title"
                  className="font-display text-2xl font-bold tracking-tight mt-1"
                >
                  {initialServiceLabel
                    ? `Quote: ${initialServiceLabel}`
                    : 'Get an Instant Shipping Quote'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSnap();
                  onClose();
                }}
                aria-label="Close quote estimator"
                className="w-9 h-9 inline-flex items-center justify-center border border-white/20 text-white hover:bg-[#FF4F00] hover:border-[#FF4F00] transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {/* Corridor Selector Grid */}
              <div>
                <label
                  htmlFor="quote-corridor-select"
                  className="block font-display text-xs font-bold uppercase tracking-[0.1em] text-[#0A0B0E] mb-2.5"
                >
                  1. Select International Corridor (From New Delhi)
                </label>
                <select
                  id="quote-corridor-select"
                  value={destinationId}
                  onChange={(e) => {
                    playTick();
                    setDestinationId(e.target.value);
                  }}
                  className="w-full px-3.5 py-3 bg-white border border-[#0A0B0E]/20 text-sm font-medium text-[#0A0B0E] focus:outline-none focus:border-[#FF4F00]"
                >
                  {INTERNATIONAL_RATES.map((lane) => (
                    <option key={lane.id} value={lane.id}>
                      {lane.country} ({lane.hubCity}) — ₹{lane.ratePerKgInr}/kg*
                      · {lane.transitDays}
                    </option>
                  ))}
                </select>

                {/* Quick Lane Buttons */}
                <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 gap-2">
                  {INTERNATIONAL_RATES.map((lane) => {
                    const active = lane.id === destinationId;
                    return (
                      <button
                        key={lane.id}
                        type="button"
                        onClick={() => {
                          playTick();
                          setDestinationId(lane.id);
                        }}
                        className={`px-2.5 py-2 text-left border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#0A0B0E] text-white border-[#0A0B0E]'
                            : 'bg-white text-[#0A0B0E] border-[#0A0B0E]/12 hover:border-[#0A0B0E]'
                        }`}
                      >
                        <span className="block text-xs font-semibold truncate">
                          {lane.country}
                        </span>
                        <span
                          className={`block font-mono-tabular text-[11px] ${
                            active ? 'text-[#FF4F00]' : 'text-[#6B7280]'
                          }`}
                        >
                          ₹{lane.ratePerKgInr}/kg
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Weight Slider + Optional Volumetric Dimensions */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="p-4 bg-white border border-[#0A0B0E]/12">
                  <div className="flex items-center justify-between mb-2">
                    <label
                      htmlFor="quote-weight-slider"
                      className="text-xs font-display font-bold uppercase tracking-[0.08em] text-[#0A0B0E] inline-flex items-center gap-1.5"
                    >
                      <Scale
                        className="w-3.5 h-3.5 text-[#FF4F00]"
                        aria-hidden="true"
                      />
                      <span>Actual Weight</span>
                    </label>
                    <span className="font-mono-tabular text-sm font-semibold text-[#0A0B0E]">
                      {weightKg.toFixed(1)} kg
                    </span>
                  </div>
                  <input
                    id="quote-weight-slider"
                    type="range"
                    min={0.5}
                    max={50}
                    step={0.5}
                    value={weightKg}
                    aria-valuetext={`${weightKg.toFixed(1)} kg`}
                    onChange={(e) => {
                      playTick();
                      setWeightKg(Number(e.target.value));
                    }}
                    className="w-full accent-[#FF4F00] cursor-pointer"
                  />
                  <div className="flex justify-between font-mono-tabular text-[10px] text-[#6B7280] mt-1">
                    <span>0.5 kg</span>
                    <span>25 kg</span>
                    <span>50 kg</span>
                  </div>
                </div>

                <div className="p-4 bg-white border border-[#0A0B0E]/12">
                  <p className="text-xs font-display font-bold uppercase tracking-[0.08em] text-[#0A0B0E] inline-flex items-center gap-1.5 mb-2">
                    <Calculator
                      className="w-3.5 h-3.5 text-[#FF4F00]"
                      aria-hidden="true"
                    />
                    <span>Box Dimensions (cm, optional)</span>
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label htmlFor="dim-l" className="sr-only">
                        Length in cm
                      </label>
                      <input
                        id="dim-l"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        placeholder="L"
                        value={lengthCm}
                        onChange={(e) => setLengthCm(e.target.value)}
                        className="w-full px-2.5 py-2 bg-[#F9F8F6] border border-[#0A0B0E]/15 font-mono-tabular text-xs focus:outline-none focus:border-[#FF4F00]"
                      />
                    </div>
                    <div>
                      <label htmlFor="dim-w" className="sr-only">
                        Width in cm
                      </label>
                      <input
                        id="dim-w"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        placeholder="W"
                        value={widthCm}
                        onChange={(e) => setWidthCm(e.target.value)}
                        className="w-full px-2.5 py-2 bg-[#F9F8F6] border border-[#0A0B0E]/15 font-mono-tabular text-xs focus:outline-none focus:border-[#FF4F00]"
                      />
                    </div>
                    <div>
                      <label htmlFor="dim-h" className="sr-only">
                        Height in cm
                      </label>
                      <input
                        id="dim-h"
                        type="number"
                        inputMode="decimal"
                        min={0}
                        placeholder="H"
                        value={heightCm}
                        onChange={(e) => setHeightCm(e.target.value)}
                        className="w-full px-2.5 py-2 bg-[#F9F8F6] border border-[#0A0B0E]/15 font-mono-tabular text-xs focus:outline-none focus:border-[#FF4F00]"
                      />
                    </div>
                  </div>
                  <p className="font-mono-tabular text-[10px] text-[#6B7280] mt-2">
                    Volumetric (L×W×H÷5000):{' '}
                    <strong className="text-[#0A0B0E]">
                      {quote.volumetricWeightKg.toFixed(2)} kg
                    </strong>
                  </p>
                </div>
              </div>

              {/* Live INR Calculation Summary */}
              <div className="p-5 bg-[#0A0B0E] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-white/60">
                    Estimated Air Freight ({quote.corridor.country} ·{' '}
                    {quote.chargeableWeightKg} kg{' '}
                    {quote.billedBasis === 'volumetric'
                      ? 'volumetric'
                      : 'actual'}
                    )
                  </p>
                  <p
                    data-testid="quote-estimated-total"
                    className="font-mono-tabular text-3xl font-medium text-white mt-1"
                  >
                    ₹{quote.estimatedTotalInr.toLocaleString('en-IN')}
                    <span className="text-sm text-[#FF4F00] ml-1.5">*</span>
                  </p>
                  <p className="font-mono-tabular text-[11px] text-white/60 mt-1">
                    Base ₹{quote.ratePerKgInr}/kg* · Est. Transit:{' '}
                    {quote.corridor.transitDays}
                  </p>
                </div>

                <a
                  href={quote.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => playSnap()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 bg-[#FF4F00] text-white text-sm font-semibold shadow-[4px_4px_0px_#FFFFFF] hover:bg-white hover:text-[#0A0B0E] transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Book on WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>

              <p className="text-[11px] text-[#6B7280] leading-relaxed">
                *Indicative base tariff per kg from New Delhi hub. Final quote
                confirms fuel surcharge, GST, and destination customs
                requirements.
              </p>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
