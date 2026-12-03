export type ServiceIconKey = 'truck' | 'globe' | 'package' | 'shield';

export interface SubService {
  title: string;
  detail: string;
}

export interface ServicePillar {
  id: string;
  index: string;
  title: string;
  shortTag: string;
  description: string;
  slaHighlight: string;
  icon: ServiceIconKey;
  subServices: readonly SubService[];
}

export const SERVICE_PILLARS: readonly ServicePillar[] = [
  {
    id: 'domestic-courier',
    index: '01',
    title: 'Domestic Courier Services',
    shortTag: 'Pan-India Road & Air Network',
    description:
      'High-frequency metro and tier-2/3 parcel movement dispatched daily from our Sarai Jullena hub across India.',
    slaHighlight: 'Same-Day NCR · 24–72h Metro',
    icon: 'truck',
    subServices: [
      {
        title: 'Same-Day & Next-Day Delivery',
        detail:
          'Priority dispatch lanes for urgent Delhi NCR deliveries and overnight air connections to major Indian metros.',
      },
      {
        title: 'Express & Standard Shipping',
        detail:
          'Choose time-definite air express or cost-optimized surface freight tuned to your shipment urgency.',
      },
      {
        title: 'Versatile Shipment Handling',
        detail:
          'From single envelopes and commercial samples to multi-piece corrugated cartons under one AWB.',
      },
      {
        title: 'Door-to-Door Convenience',
        detail:
          'Scheduled doorstep pickup from offices or residences with verified POD confirmation on delivery.',
      },
    ],
  },
  {
    id: 'international-courier',
    index: '02',
    title: 'International Courier Services',
    shortTag: '12+ Global Export Corridors',
    description:
      'Direct international export shipping from New Delhi to the Middle East, Europe, Asia-Pacific, and North America.',
    slaHighlight: '3–7 Business Days Worldwide',
    icon: 'globe',
    subServices: [
      {
        title: 'Global Shipping Network',
        detail:
          'Direct routing to UAE, UK, USA, Canada, Germany, Singapore, Australia, and key global trade hubs.',
      },
      {
        title: 'Air Express & Economy Options',
        detail:
          'Tiered international priority air freight and economical consolidated lanes starting at ₹405/kg.',
      },
      {
        title: 'Expert Customs Assistance',
        detail:
          'Commercial invoice checks, HS code validation, and proactive export/import clearance coordination.',
      },
      {
        title: 'Secure Global Handling',
        detail:
          'Tamper-evident sealing, barcode milestone scanning, and end-to-end AWB visibility across borders.',
      },
    ],
  },
  {
    id: 'ecommerce-business',
    index: '03',
    title: 'E-commerce & Business Logistics',
    shortTag: 'D2C, B2B & Commercial Accounts',
    description:
      'Scalable commercial fulfillment, bulk dispatch workflows, and COD collections built for growing Indian brands.',
    slaHighlight: 'Dedicated Account Desk',
    icon: 'package',
    subServices: [
      {
        title: 'Bulk Shipment Management',
        detail:
          'Consolidated manifest booking, multi-carrier rate optimization, and automated batch AWB generation.',
      },
      {
        title: 'B2B & B2C Fulfillment',
        detail:
          'Seamless handling for both retail store replenishment pallets and high-volume individual D2C orders.',
      },
      {
        title: 'COD Services & Custom Packaging',
        detail:
          'Reliable Cash-on-Delivery remittance cycles paired with transit-grade protective packaging options.',
      },
      {
        title: 'Warehousing & Distribution',
        detail:
          'Strategic short-term staging, pick-and-pack kitting, and regional line-haul distribution from Delhi.',
      },
    ],
  },
  {
    id: 'specialized-services',
    index: '04',
    title: 'Specialized Services',
    shortTag: 'Sensitive, High-Value & Oversized',
    description:
      'Precision chain-of-custody protocols for regulated medical consignments, legal dossiers, fragile assets, and heavy freight.',
    slaHighlight: 'Chain-of-Custody Verified',
    icon: 'shield',
    subServices: [
      {
        title: 'Medical & Pharmaceutical Couriers',
        detail:
          'Time-critical dispatch of clinical samples, diagnostic kits, and compliant healthcare supplies.',
      },
      {
        title: 'Legal & Confidential Document Delivery',
        detail:
          'Tamper-proof pouches with direct-handover signatures for contracts, tenders, and embassy paperwork.',
      },
      {
        title: 'Fragile & High-Value Handling',
        detail:
          'Double-walled cushioning, shock-aware loading, and dedicated supervision for delicate instrumentation.',
      },
      {
        title: 'Heavy & Oversized Cargo',
        detail:
          'Palletized industrial machinery, exhibition booths, and multi-hundred-kilogram air or sea freight.',
      },
    ],
  },
] as const;
