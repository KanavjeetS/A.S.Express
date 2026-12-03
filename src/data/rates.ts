export type CorridorRegion =
  | 'Middle East'
  | 'Asia-Pacific'
  | 'Europe'
  | 'North America';

export interface InternationalRate {
  id: string;
  country: string;
  isoCode: string;
  hubCity: string;
  ratePerKgInr: number;
  transitDays: string;
  region: CorridorRegion;
  mode: 'Air Express & Economy';
}

export const VOLUMETRIC_DIVISOR = 5000;

export const INTERNATIONAL_RATES: readonly InternationalRate[] = [
  {
    id: 'uae',
    country: 'UAE',
    isoCode: 'AE',
    hubCity: 'Dubai (DXB)',
    ratePerKgInr: 405,
    transitDays: '3–4 Business Days',
    region: 'Middle East',
    mode: 'Air Express & Economy',
  },
  {
    id: 'malaysia',
    country: 'Malaysia',
    isoCode: 'MY',
    hubCity: 'Kuala Lumpur (KUL)',
    ratePerKgInr: 475,
    transitDays: '3–5 Business Days',
    region: 'Asia-Pacific',
    mode: 'Air Express & Economy',
  },
  {
    id: 'denmark',
    country: 'Denmark',
    isoCode: 'DK',
    hubCity: 'Copenhagen (CPH)',
    ratePerKgInr: 645,
    transitDays: '4–6 Business Days',
    region: 'Europe',
    mode: 'Air Express & Economy',
  },
  {
    id: 'germany',
    country: 'Germany',
    isoCode: 'DE',
    hubCity: 'Frankfurt (FRA)',
    ratePerKgInr: 650,
    transitDays: '4–6 Business Days',
    region: 'Europe',
    mode: 'Air Express & Economy',
  },
  {
    id: 'new-zealand',
    country: 'New Zealand',
    isoCode: 'NZ',
    hubCity: 'Auckland (AKL)',
    ratePerKgInr: 655,
    transitDays: '5–7 Business Days',
    region: 'Asia-Pacific',
    mode: 'Air Express & Economy',
  },
  {
    id: 'australia',
    country: 'Australia',
    isoCode: 'AU',
    hubCity: 'Sydney (SYD)',
    ratePerKgInr: 710,
    transitDays: '4–6 Business Days',
    region: 'Asia-Pacific',
    mode: 'Air Express & Economy',
  },
  {
    id: 'uk',
    country: 'UK',
    isoCode: 'GB',
    hubCity: 'London (LHR)',
    ratePerKgInr: 751,
    transitDays: '3–5 Business Days',
    region: 'Europe',
    mode: 'Air Express & Economy',
  },
  {
    id: 'thailand',
    country: 'Thailand',
    isoCode: 'TH',
    hubCity: 'Bangkok (BKK)',
    ratePerKgInr: 785,
    transitDays: '3–5 Business Days',
    region: 'Asia-Pacific',
    mode: 'Air Express & Economy',
  },
  {
    id: 'singapore',
    country: 'Singapore',
    isoCode: 'SG',
    hubCity: 'Singapore (SIN)',
    ratePerKgInr: 790,
    transitDays: '3–4 Business Days',
    region: 'Asia-Pacific',
    mode: 'Air Express & Economy',
  },
  {
    id: 'hong-kong',
    country: 'Hong Kong',
    isoCode: 'HK',
    hubCity: 'Hong Kong (HKG)',
    ratePerKgInr: 800,
    transitDays: '3–5 Business Days',
    region: 'Asia-Pacific',
    mode: 'Air Express & Economy',
  },
  {
    id: 'usa',
    country: 'USA',
    isoCode: 'US',
    hubCity: 'New York (JFK)',
    ratePerKgInr: 918,
    transitDays: '4–6 Business Days',
    region: 'North America',
    mode: 'Air Express & Economy',
  },
  {
    id: 'canada',
    country: 'Canada',
    isoCode: 'CA',
    hubCity: 'Toronto (YYZ)',
    ratePerKgInr: 975,
    transitDays: '4–7 Business Days',
    region: 'North America',
    mode: 'Air Express & Economy',
  },
] as const;
