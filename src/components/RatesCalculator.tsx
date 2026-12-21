'use client';

import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  ChevronDown,
  Scale,
  SlidersHorizontal,
} from 'lucide-react';
import { INTERNATIONAL_RATES } from '@/src/data/rates';
import { calculateQuote, type ShipmentMode } from '@/src/utils/logisticsLogic';
import {
  BlurText,
  CountUp,
  DecryptedText,
  SpecularButton,
  SpotlightCard,
} from './reactbits';
import { playSnap, playTick } from '@/src/utils/soundEngine';

interface RatesCalculatorProps {
  selectedDestinationId?: string;
  onSelectDestination?: (id: string) => void;
}

const SHIPMENT_MODES: readonly ShipmentMode[] = [
  'Personal / Student Parcel',
  'Business / Bulk Export',
] as const;

export default function RatesCalculator({
  selectedDestinationId,
  onSelectDestination,
}: RatesCalculatorProps) {
  const [internalDestId, setInternalDestId] = useState<string>('uae');
  const destinationId = selectedDestinationId ?? internalDestId;
  const setDestinationId = (id: string) => {
    setInternalDestId(id);
    onSelectDestination?.(id);
  };

  const [shipmentMode, setShipmentMode] = useState<ShipmentMode>(
    'Personal / Student Parcel',
  );
  const [weightKg, setWeightKg] = useState<number>(5);
  const [useVolumetric, setUseVolumetric] = useState<boolean>(false);
  const [lengthCm, setLengthCm] = useState<string>('35');
  const [widthCm, setWidthCm] = useState<string>('30');
  const [heightCm, setHeightCm] = useState<string>('25');
  const [showAllRates, setShowAllRates] = useState<boolean>(false);

  const quote = useMemo(
    () =>
      calculateQuote({
        destinationId,
        actualWeightKg: weightKg,
        useVolumetric,
        lengthCm: Number(lengthCm) || 0,
        widthCm: Number(widthCm) || 0,
        heightCm: Number(heightCm) || 0,
        shipmentMode,
      }),
    [
      destinationId,
      weightKg,
      useVolumetric,
      lengthCm,
      widthCm,
      heightCm,
      shipmentMode,
    ],
  );

  return (
    <section
      id="rates"
      aria-label="International Rate Estimator"
      className="relative bg-[#06070A] text-white py-24 md:py-32 border-t border-white/10 overflow-hidden"
    >
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-[660px] mb-12">
          <p className="font-mono-tabular text-xs uppercase tracking-[0.18em] text-[#FF4F00] mb-3">
            <DecryptedText text="INSTANT TARIFF · TRANSPARENT INR PRICING" />
          </p>
          <BlurText
            as="h2"
            text="Know your shipping cost in seconds."
            highlightWord="seconds."
            className="font-display font-bold text-[clamp(2rem,4.2vw,3.4rem)] leading-[1.04] tracking-[-0.03em] text-white"
          />
        </div>

        {/* Clean 2-Column Estimator Card */}
        <div
          id="rates-calculator"
          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
        >
          {/* Left Controls (7 cols) */}
          <SpotlightCard className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-6">
              {/* Destination & Mode Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="calc-destination"
                    className="block font-mono-tabular text-[11px] uppercase tracking-wider text-white/55 mb-2"
                  >
                    Destination Country
                  </label>
                  <select
                    id="calc-destination"
                    value={destinationId}
                    onChange={(e) => {
                      playSnap();
                      setDestinationId(e.target.value);
                    }}
                    className="w-full rounded-[4px] bg-white/[0.05] border border-white/15 px-3.5 py-3 text-sm text-white focus:outline-none focus:border-[#FF4F00] cursor-pointer"
                  >
                    {INTERNATIONAL_RATES.map((rate) => (
                      <option
                        key={rate.id}
                        value={rate.id}
                        className="bg-[#0D1017] text-white"
                      >
                        {rate.country} ({rate.hubCity}) — ₹{rate.ratePerKgInr}
                        /kg
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <span className="block font-mono-tabular text-[11px] uppercase tracking-wider text-white/55 mb-2">
                    Shipment Type
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {SHIPMENT_MODES.map((mode) => {
                      const active = shipmentMode === mode;
                      return (
                        <button
                          key={mode}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            playTick();
                            setShipmentMode(mode);
                          }}
                          className={`rounded-[4px] px-3 py-2.5 text-xs font-medium border transition-all cursor-pointer truncate ${
                            active
                              ? 'bg-[#FF4F00] text-white border-[#FF4F00]'
                              : 'bg-white/[0.04] text-white/70 border-white/12 hover:border-white/30'
                          }`}
                        >
                          {mode === 'Personal / Student Parcel'
                            ? 'Personal'
                            : 'Business'}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Weight Slider */}
              <div>
                <div className="flex items-center justify-between gap-4 mb-2">
                  <label
                    htmlFor="calc-weight"
                    className="font-mono-tabular text-[11px] uppercase tracking-wider text-white/55 flex items-center gap-1.5"
                  >
                    <Scale
                      className="w-3.5 h-3.5 text-[#FF4F00]"
                      aria-hidden="true"
                    />
                    <span>Parcel Weight</span>
                  </label>
                  <span className="font-mono-tabular text-base font-bold text-white">
                    {weightKg.toFixed(1)} kg
                  </span>
                </div>
                <input
                  id="calc-weight"
                  type="range"
                  min={0.5}
                  max={50}
                  step={0.5}
                  value={weightKg}
                  aria-valuetext={`${weightKg.toFixed(1)} kg`}
                  onChange={(e) => setWeightKg(Number(e.target.value))}
                  className="w-full h-2 rounded-full bg-white/10 cursor-pointer"
                />
                <div className="mt-1.5 flex justify-between font-mono-tabular text-[10px] text-white/40">
                  <span>0.5 kg</span>
                  <span>25 kg</span>
                  <span>50 kg</span>
                </div>
              </div>

              {/* Optional Box Dimensions Toggle */}
              <div>
                <button
                  type="button"
                  onClick={() => {
                    playTick();
                    setUseVolumetric((prev) => !prev);
                  }}
                  aria-expanded={useVolumetric}
                  className="inline-flex items-center gap-2 text-xs text-white/70 hover:text-white transition-colors cursor-pointer"
                >
                  <SlidersHorizontal
                    className="w-3.5 h-3.5 text-[#FF4F00]"
                    aria-hidden="true"
                  />
                  <span>
                    {useVolumetric
                      ? 'Hide box dimensions (volumetric check)'
                      : 'Add box dimensions (optional volumetric check)'}
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {useVolumetric && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 grid grid-cols-3 gap-3 pt-4 border-t border-white/10">
                        {[
                          {
                            id: 'calc-dim-length',
                            label: 'Length (cm)',
                            val: lengthCm,
                            set: setLengthCm,
                          },
                          {
                            id: 'calc-dim-width',
                            label: 'Width (cm)',
                            val: widthCm,
                            set: setWidthCm,
                          },
                          {
                            id: 'calc-dim-height',
                            label: 'Height (cm)',
                            val: heightCm,
                            set: setHeightCm,
                          },
                        ].map((dim) => (
                          <div key={dim.id}>
                            <label
                              htmlFor={dim.id}
                              className="block font-mono-tabular text-[10px] text-white/50 mb-1"
                            >
                              {dim.label}
                            </label>
                            <input
                              id={dim.id}
                              type="number"
                              inputMode="decimal"
                              min={1}
                              max={300}
                              value={dim.val}
                              onChange={(e) => dim.set(e.target.value)}
                              className="w-full rounded-xl bg-white/[0.06] border border-white/15 px-3 py-2 text-xs font-mono-tabular text-white focus:outline-none focus:border-[#FF4F00]"
                            />
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Expandable Full 12-Country Reference */}
            <div className="pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setShowAllRates((p) => !p);
                }}
                className="inline-flex items-center gap-1.5 font-mono-tabular text-xs text-white/60 hover:text-white transition-colors cursor-pointer"
              >
                <span>
                  {showAllRates
                    ? 'Hide 12-country tariff list'
                    : 'View all 12 country starting rates'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform ${
                    showAllRates ? 'rotate-180 text-[#FF4F00]' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              <AnimatePresence initial={false}>
                {showAllRates && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {INTERNATIONAL_RATES.map((rate) => {
                        const selected = rate.id === destinationId;
                        return (
                          <button
                            key={rate.id}
                            type="button"
                            onClick={() => {
                              playSnap();
                              setDestinationId(rate.id);
                            }}
                            className={`px-3 py-2 rounded-xl text-left border text-xs transition-all cursor-pointer ${
                              selected
                                ? 'bg-[#FF4F00]/15 border-[#FF4F00] text-white'
                                : 'bg-white/[0.03] border-white/10 text-white/70 hover:border-white/25'
                            }`}
                          >
                            <span className="block font-semibold truncate">
                              {rate.country}
                            </span>
                            <span className="font-mono-tabular text-[11px] text-[#FF4F00]">
                              ₹{rate.ratePerKgInr}/kg
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </SpotlightCard>

          {/* Right Live Estimate Output (5 cols) */}
          <SpotlightCard
            spotlightColor="rgba(56, 189, 248, 0.14)"
            className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-gradient-to-br from-[#0F131D] to-[#0A0C12]"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#FF4F00]">
                  Estimated Freight
                </span>
                <span className="px-2.5 py-1 rounded-[2px] bg-white/[0.05] border border-white/10 font-mono-tabular text-[10px] uppercase tracking-wider text-white/75">
                  {quote.corridor.transitDays}
                </span>
              </div>

              <div className="mt-6">
                <p className="font-display text-4xl sm:text-5xl font-bold text-white tracking-tight">
                  ₹<CountUp to={quote.estimatedTotalInr} durationMs={400} />
                </p>
                <p className="mt-2 font-mono-tabular text-xs text-white/55">
                  New Delhi (DEL) → {quote.corridor.country} (
                  {quote.corridor.hubCity})
                </p>
              </div>

              <div className="mt-7 space-y-3 pt-6 border-t border-white/10 text-xs">
                <div className="flex justify-between">
                  <span className="text-white/55">Rate per kg</span>
                  <span className="font-mono-tabular text-white font-medium">
                    ₹{quote.ratePerKgInr}/kg
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/55">Chargeable weight</span>
                  <span className="font-mono-tabular text-white font-medium">
                    {quote.chargeableWeightKg} kg ({quote.billedBasis})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/55">Customs check</span>
                  <span className="font-mono-tabular text-[#38BDF8] font-medium">
                    Included
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-8">
              <a
                href={quote.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => playSnap()}
                className="block w-full"
              >
                <SpecularButton
                  type="button"
                  variant="primary"
                  className="w-full py-3.5 text-sm"
                >
                  <span>Book on WhatsApp</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </SpecularButton>
              </a>
              <p className="mt-2.5 text-center font-mono-tabular text-[10px] text-white/45">
                Direct pickup from Delhi NCR · GST &amp; customs verified before
                uplift
              </p>
            </div>
          </SpotlightCard>
        </div>
      </div>
    </section>
  );
}
