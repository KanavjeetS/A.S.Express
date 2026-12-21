export interface FaqItem {
  id: string;
  index: string;
  question: string;
  answer: string;
  category: string;
}

export const FAQS: readonly FaqItem[] = [
  {
    id: 'customs-clearance',
    index: '01',
    category: 'International Customs',
    question:
      'How does AS Express handle international customs clearance and documentation?',
    answer:
      'Our New Delhi export desk reviews your commercial invoice, packing list, KYC, and HS codes prior to uplift. We coordinate directly with partner customs brokers across all 12+ international corridors so shipments clear smoothly without avoidable holds.',
  },
  {
    id: 'volumetric-weight',
    index: '02',
    category: 'Billing & Weight',
    question: 'How is volumetric weight calculated versus actual dead weight?',
    answer:
      'International air carriers bill on whichever is higher: actual scale weight or volumetric weight calculated as (Length × Width × Height in cm) ÷ 5000. Our instant quote calculator computes both upfront so there are zero billing surprises at dispatch.',
  },
  {
    id: 'medical-fragile',
    index: '03',
    category: 'Specialized Handling',
    question:
      'Can you transport temperature-sensitive medical supplies or fragile instrumentation?',
    answer:
      'Yes. Our Specialized Services desk handles pharmaceutical parcels, clinical documentation, and fragile high-value equipment using shock-absorbing multi-wall packaging, tamper-evident seals, and priority chain-of-custody routing.',
  },
  {
    id: 'b2b-cod-accounts',
    index: '04',
    category: 'Commercial Accounts',
    question:
      'Do you offer B2B corporate billing, bulk discounts, and COD for e-commerce brands?',
    answer:
      'Yes. Businesses shipping recurring domestic or international volumes can open a dedicated AS Express commercial account with consolidated invoicing, multi-carrier routing across Blue Dart, Spoton, Trackon, and Shree Maruti, plus scheduled COD remittance.',
  },
  {
    id: 'realtime-tracking',
    index: '05',
    category: 'Tracking & Visibility',
    question: 'How do I track my shipment in real time after pickup?',
    answer:
      'Every booking generates an AWB tracking ID immediately upon pickup confirmation. Enter your AWB in our Quick-Track bar anytime to inspect live milestones from Sarai Jullena Hub intake through customs clearance and final proof of delivery.',
  },
] as const;
