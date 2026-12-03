export interface Testimonial {
  id: string;
  name: string;
  role: string;
  company: string;
  monogram: string;
  corridor: string;
  quote: string;
}

export const TESTIMONIALS: readonly Testimonial[] = [
  {
    id: 'rahul-mehta',
    name: 'Rahul Mehta',
    role: 'Operations Manager',
    company: 'BrightTech Solutions',
    monogram: 'RM',
    corridor: 'New Delhi → Germany & UK',
    quote:
      'AS Express consolidated our weekly hardware dispatches across domestic and European lanes. Customs paperwork is verified before pickup, eliminating port delays we used to absorb every quarter.',
  },
  {
    id: 'neha-sharma',
    name: 'Neha Sharma',
    role: 'Founder',
    company: 'NS Boutique',
    monogram: 'NS',
    corridor: 'New Delhi → UAE, USA & Pan-India',
    quote:
      'Every bespoke garment shipment leaves our studio with double-check packaging and live AWB updates. Our overseas clients in Dubai and New York consistently receive parcels within four to five days.',
  },
  {
    id: 'arjun-verma',
    name: 'Arjun Verma',
    role: 'Procurement Executive',
    company: 'Global Enterprises',
    monogram: 'AV',
    corridor: 'Pan-India B2B & Singapore',
    quote:
      'Having one responsive Sarai Jullena dispatch desk across DHL, Blue Dart, and Spoton saves our procurement team hours every week. Rates stay transparent and urgent pickups actually happen on time.',
  },
] as const;
