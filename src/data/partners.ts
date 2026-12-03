export interface CourierPartner {
  id: string;
  name: string;
  shortCode: string;
  networkFocus: string;
}

export const COURIER_PARTNERS: readonly CourierPartner[] = [
  {
    id: 'dhl',
    name: 'DHL',
    shortCode: 'DHL',
    networkFocus: 'Global Air Express & Priority Customs',
  },
  {
    id: 'blue-dart',
    name: 'Blue Dart',
    shortCode: 'BD',
    networkFocus: 'Domestic Air Express & Metro Overnight',
  },
  {
    id: 'spoton',
    name: 'Spoton',
    shortCode: 'SP',
    networkFocus: 'B2B Commercial Surface & Heavy Line-Haul',
  },
  {
    id: 'shree-maruti',
    name: 'Shree Maruti Courier Services',
    shortCode: 'SMCS',
    networkFocus: 'Pan-India Regional & E-Commerce Reach',
  },
  {
    id: 'trackon',
    name: 'Trackon Couriers',
    shortCode: 'TRK',
    networkFocus: 'Express Document & Parcel Distribution',
  },
] as const;
