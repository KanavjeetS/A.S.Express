import { buildWhatsAppUrl } from '../data/company';
import {
  INTERNATIONAL_RATES,
  VOLUMETRIC_DIVISOR,
  type InternationalRate,
} from '../data/rates';

export type TelemetryLeg = 'DEL HUB' | 'ROAD' | 'SEA' | 'AIR';

export interface TelemetryState {
  speedKmh: number;
  speedDisplay: string;
  activeLeg: TelemetryLeg;
  progressPercent: number;
}

export interface ShipmentMilestone {
  id: string;
  step: number;
  title: string;
  location: string;
  timestamp: string;
  detail: string;
  status: 'completed' | 'current' | 'upcoming';
}

export interface ShipmentRecord {
  awb: string;
  origin: string;
  destination: string;
  corridorCode: string;
  serviceType: string;
  carrierPartner: string;
  weightKg: number;
  estimatedDelivery: string;
  currentStageLabel: string;
  milestones: readonly ShipmentMilestone[];
}

export type AwbLookupResult =
  | { ok: true; shipment: ShipmentRecord }
  | { ok: false; error: string };

export type ShipmentMode =
  | 'Personal / Student Parcel'
  | 'Business / Bulk Export';

export type RegionFilter =
  | 'All'
  | 'Europe'
  | 'Asia-Pacific'
  | 'North America'
  | 'Middle East';

export const REGION_FILTERS: readonly RegionFilter[] = [
  'All',
  'Europe',
  'Asia-Pacific',
  'North America',
  'Middle East',
] as const;

export interface QuoteInput {
  destinationId: string;
  actualWeightKg: number;
  lengthCm?: number;
  widthCm?: number;
  heightCm?: number;
  useVolumetric?: boolean;
  shipmentMode?: ShipmentMode;
  serviceLabel?: string;
}

export interface QuoteCalculation {
  corridor: InternationalRate;
  shipmentMode: ShipmentMode;
  actualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
  billedBasis: 'actual' | 'volumetric';
  ratePerKgInr: number;
  estimatedTotalInr: number;
  whatsappUrl: string;
  whatsappMessage: string;
}

export function filterRatesByRegion(
  rates: readonly InternationalRate[],
  region: RegionFilter,
): InternationalRate[] {
  if (region === 'All') {
    return [...rates];
  }
  return rates.filter((rate) => rate.region === region);
}

const AWB_PATTERN = /^[A-Z0-9-]{6,18}$/;

export function lookupShipment(rawInput: string): AwbLookupResult {
  const normalized = rawInput.trim().toUpperCase().replace(/\s+/g, '');

  if (!normalized) {
    return {
      ok: false,
      error: 'Enter an AWB or Tracking ID (for example, ASE2026DEL).',
    };
  }

  if (!AWB_PATTERN.test(normalized)) {
    return {
      ok: false,
      error:
        'AWB IDs must be 6–18 letters or digits (no spaces or special symbols). Try ASE2026DEL.',
    };
  }

  if (normalized === 'ASE2026DEL') {
    return {
      ok: true,
      shipment: {
        awb: 'ASE2026DEL',
        origin: 'Sarai Jullena Hub, New Delhi (DEL)',
        destination: 'London Gateway, United Kingdom (LHR)',
        corridorCode: 'DEL → LHR',
        serviceType: 'International Air Express',
        carrierPartner: 'DHL Priority Export',
        weightKg: 6.5,
        estimatedDelivery: '3–5 Business Days · On Schedule',
        currentStageLabel: 'In Transit · Air Uplift Confirmed',
        milestones: [
          {
            id: 'pickup',
            step: 1,
            title: 'Pickup Scheduled',
            location: 'Okhla Industrial Area, New Delhi',
            timestamp: 'Day 1 · 10:15 IST',
            detail:
              'Consignment collected by AS Express dispatch rider; KYC & packing list verified.',
            status: 'completed',
          },
          {
            id: 'hub',
            step: 2,
            title: 'Sarai Jullena Hub',
            location: '152 Mohan Bhawan, Sarai Jullena, New Delhi',
            timestamp: 'Day 1 · 14:40 IST',
            detail:
              'Dimensional scan completed (6.5 kg chargeable); export air pouch sealed and barcoded.',
            status: 'completed',
          },
          {
            id: 'customs',
            step: 3,
            title: 'Customs Cleared',
            location: 'IGI Airport Cargo Terminal (DEL)',
            timestamp: 'Day 1 · 21:05 IST',
            detail:
              'Commercial invoice & HS codes cleared Indian Export Customs with zero hold.',
            status: 'completed',
          },
          {
            id: 'transit',
            step: 4,
            title: 'In Transit',
            location: 'Air Corridor DEL → LHR',
            timestamp: 'Day 2 · 04:20 IST',
            detail:
              'Departed Indira Gandhi International Cargo Hub aboard scheduled priority freighter.',
            status: 'current',
          },
          {
            id: 'delivered',
            step: 5,
            title: 'Delivered',
            location: 'London Recipient Address, UK',
            timestamp: 'Estimated · Day 4',
            detail:
              'Final-mile handover with digital signature proof of delivery (POD).',
            status: 'upcoming',
          },
        ],
      },
    };
  }

  // Deterministic corridor assignment for any valid user-entered AWB ID
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    hash = (hash * 31 + normalized.charCodeAt(i)) >>> 0;
  }

  const lane = INTERNATIONAL_RATES[hash % INTERNATIONAL_RATES.length];
  const partnerNames = ['DHL', 'Blue Dart', 'Spoton', 'Trackon Couriers'];
  const partner = partnerNames[hash % partnerNames.length];
  const weightKg = Number((((hash % 18) + 2) * 0.5).toFixed(1));
  const stageIndex = (hash % 3) + 2; // 2 (Customs), 3 (In Transit), or 4 (Delivered)

  const milestoneSpecs = [
    {
      id: 'pickup',
      step: 1,
      title: 'Pickup Scheduled',
      location: 'New Delhi Dispatch Zone',
      timestamp: 'Day 1 · 09:50 IST',
      detail: 'Parcel collected and AWB barcode assigned at shipper doorstep.',
    },
    {
      id: 'hub',
      step: 2,
      title: 'Sarai Jullena Hub',
      location: 'Sarai Jullena, New Delhi - 110025',
      timestamp: 'Day 1 · 13:30 IST',
      detail: `Sorted at AS Express Delhi Gateway (${weightKg} kg verified) for ${lane.country} lane.`,
    },
    {
      id: 'customs',
      step: 3,
      title: 'Customs Cleared',
      location: 'IGI Export Terminal, New Delhi',
      timestamp: 'Day 1 · 20:15 IST',
      detail: 'Export documentation validated and released for international uplift.',
    },
    {
      id: 'transit',
      step: 4,
      title: 'In Transit',
      location: `En route to ${lane.hubCity}`,
      timestamp: 'Day 2 · 06:40 IST',
      detail: `Line-haul active via ${partner} network toward ${lane.country}.`,
    },
    {
      id: 'delivered',
      step: 5,
      title: 'Delivered',
      location: `${lane.hubCity}, ${lane.country}`,
      timestamp: stageIndex === 4 ? 'Completed · POD Signed' : `Est. ${lane.transitDays}`,
      detail:
        stageIndex === 4
          ? 'Consignment delivered and signed by consignee.'
          : 'Awaiting destination arrival and last-mile courier dispatch.',
    },
  ];

  const milestones: ShipmentMilestone[] = milestoneSpecs.map((item, idx) => ({
    ...item,
    status:
      idx < stageIndex
        ? 'completed'
        : idx === stageIndex
          ? stageIndex === 4
            ? 'completed'
            : 'current'
          : 'upcoming',
  }));

  const currentStageLabel =
    stageIndex === 4
      ? 'Delivered · POD Verified'
      : stageIndex === 3
        ? `In Transit · ${lane.hubCity}`
        : 'Customs Cleared · Awaiting Uplift';

  return {
    ok: true,
    shipment: {
      awb: normalized,
      origin: 'Sarai Jullena Hub, New Delhi (DEL)',
      destination: `${lane.hubCity}, ${lane.country}`,
      corridorCode: `DEL → ${lane.isoCode}`,
      serviceType: lane.mode,
      carrierPartner: partner,
      weightKg,
      estimatedDelivery: lane.transitDays,
      currentStageLabel,
      milestones,
    },
  };
}

export function roundToHalfKg(kg: number): number {
  const safe = Math.max(0.5, kg);
  return Math.ceil(safe * 2) / 2;
}

export function calculateQuote(input: QuoteInput): QuoteCalculation {
  const corridor =
    INTERNATIONAL_RATES.find((r) => r.id === input.destinationId) ??
    INTERNATIONAL_RATES[0];

  const shipmentMode: ShipmentMode =
    input.shipmentMode ?? 'Personal / Student Parcel';

  const actualWeightKg = Number(Math.max(0.5, input.actualWeightKg).toFixed(2));

  const l = Math.max(0, input.lengthCm ?? 0);
  const w = Math.max(0, input.widthCm ?? 0);
  const h = Math.max(0, input.heightCm ?? 0);

  const volumetricEnabled = input.useVolumetric !== false;
  const volumetricWeightKg =
    volumetricEnabled && l > 0 && w > 0 && h > 0
      ? Number(((l * w * h) / VOLUMETRIC_DIVISOR).toFixed(2))
      : 0;

  const billedBasis: 'actual' | 'volumetric' =
    volumetricWeightKg > actualWeightKg ? 'volumetric' : 'actual';

  const chargeableWeightKg = roundToHalfKg(
    Math.max(actualWeightKg, volumetricWeightKg),
  );

  const estimatedTotalInr = Math.round(
    chargeableWeightKg * corridor.ratePerKgInr,
  );

  const serviceNote = input.serviceLabel ? ` [${input.serviceLabel}]` : '';
  const whatsappMessage = `Hello AS Express, I would like to book a shipment${serviceNote} from New Delhi:\n• Destination: ${corridor.country} (${corridor.hubCity})\n• Mode: ${shipmentMode}\n• Chargeable Weight: ${chargeableWeightKg} kg (${billedBasis})\n• Estimated Base Total: ₹${estimatedTotalInr.toLocaleString('en-IN')} (@ ₹${corridor.ratePerKgInr}/kg*)`;

  return {
    corridor,
    shipmentMode,
    actualWeightKg,
    volumetricWeightKg,
    chargeableWeightKg,
    billedBasis,
    ratePerKgInr: corridor.ratePerKgInr,
    estimatedTotalInr,
    whatsappUrl: buildWhatsAppUrl(whatsappMessage),
    whatsappMessage,
  };
}

export function computeTelemetryState(
  scrollY: number,
  maxScroll: number,
  velocityPxPerSec: number,
  legOverride?: TelemetryLeg,
): TelemetryState {
  const safeMax = Math.max(1, maxScroll);
  const ratio = Math.min(1, Math.max(0, scrollY / safeMax));
  const progressPercent = Math.round(ratio * 100);

  // Map scroll velocity smoothly into 0..42 km/h telemetry gauge
  const rawSpeed = Math.round(Math.min(42, Math.abs(velocityPxPerSec) / 55));
  const speedKmh = Math.max(0, Math.min(42, rawSpeed));
  const speedDisplay = `${String(speedKmh).padStart(2, '0')} km/h`;

  let activeLeg: TelemetryLeg = legOverride ?? 'DEL HUB';
  if (!legOverride) {
    if (ratio >= 0.78) {
      activeLeg = 'AIR';
    } else if (ratio >= 0.5) {
      activeLeg = 'SEA';
    } else if (ratio >= 0.12) {
      activeLeg = 'ROAD';
    }
  }

  return {
    speedKmh,
    speedDisplay,
    activeLeg,
    progressPercent,
  };
}

export function evaluateWhooshTrigger(
  progress: number,
  alreadyTriggered: boolean,
): { shouldPlay: boolean; nextTriggered: boolean } {
  if (progress >= 0.5 && !alreadyTriggered) {
    return { shouldPlay: true, nextTriggered: true };
  }
  if (progress < 0.2 && alreadyTriggered) {
    return { shouldPlay: false, nextTriggered: false };
  }
  return { shouldPlay: false, nextTriggered: alreadyTriggered };
}

export function getNextSlideIndex(
  currentIndex: number,
  delta: number,
  total: number,
): number {
  if (total <= 0) return 0;
  return ((currentIndex + delta) % total + total) % total;
}

export type InquiryType =
  | 'Get a Quote'
  | 'Track Shipment'
  | 'B2B Partnership';

export const INQUIRY_TYPES: readonly InquiryType[] = [
  'Get a Quote',
  'Track Shipment',
  'B2B Partnership',
] as const;

export interface ContactFormValues {
  name: string;
  email: string;
  phone: string;
  inquiryType: InquiryType;
  awbNumber: string;
  message: string;
}

export interface ContactFormErrors {
  name?: string;
  email?: string;
  phone?: string;
  awbNumber?: string;
  message?: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: ContactFormErrors;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateContactForm(
  values: ContactFormValues,
): ContactValidationResult {
  const errors: ContactFormErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = 'Please enter your full name (at least 2 characters).';
  }

  if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  const digits = values.phone.replace(/\D/g, '');
  if (digits.length < 8 || digits.length > 15) {
    errors.phone = 'Please enter a valid phone or WhatsApp number.';
  }

  const trimmedAwb = values.awbNumber.trim().toUpperCase().replace(/\s+/g, '');
  if (trimmedAwb.length > 0 && !AWB_PATTERN.test(trimmedAwb)) {
    errors.awbNumber =
      'AWB / Tracking numbers should be 6–18 letters or digits (e.g. ASE2026DEL).';
  }

  if (values.message.trim().length < 10) {
    errors.message =
      'Please share a short shipment summary (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildContactWhatsAppUrl(values: ContactFormValues): string {
  const awbLine = values.awbNumber.trim()
    ? `\n• AWB / Tracking: ${values.awbNumber.trim().toUpperCase()}`
    : '';
  const summary = `Hello AS Express, I submitted an inquiry via the website:\n• Name: ${values.name.trim()}\n• Type: ${values.inquiryType}\n• Phone: ${values.phone.trim()}\n• Email: ${values.email.trim()}${awbLine}\n• Details: ${values.message.trim()}`;
  return buildWhatsAppUrl(summary);
}
