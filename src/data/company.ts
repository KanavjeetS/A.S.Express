export interface NavItem {
  id: 'home' | 'about' | 'services' | 'rates' | 'contact';
  label: string;
  href: string;
}

export const COMPANY = {
  name: 'AS Express',
  tagline: 'Fast, Reliable Global Logistics Solutions',
  founded: 2008,
  gatewayBadge: 'NEW DELHI GLOBAL GATEWAY · EST. 2008',
  address:
    '152 Mohan Bhawan, Near Shri Ram Medicos, Sarai Jullena, New Delhi - 110025',
  shortAddress: 'Sarai Jullena, New Delhi - 110025',
  phone: '+91 98216 53029',
  phoneHref: 'tel:+919821653029',
  whatsappNumber: '919821653029',
  email: 'info@asexpresss.com',
  emailHref: 'mailto:info@asexpresss.com',
  operatingHours: 'Mon – Sat · 09:30 – 20:00 IST',
  copyright: 'Copyright © 2026 AS Express. All rights reserved.',
  hubCode: 'DEL-SJ-01',
} as const;

export const NAV_LINKS: readonly NavItem[] = [
  { id: 'home', label: 'Home', href: '#home' },
  { id: 'about', label: 'About', href: '#about' },
  { id: 'services', label: 'Services', href: '#services' },
  { id: 'rates', label: 'Rates', href: '#rates' },
  { id: 'contact', label: 'Contact', href: '#contact' },
] as const;

export function buildWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${COMPANY.whatsappNumber}`;
  if (!message || !message.trim()) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}
