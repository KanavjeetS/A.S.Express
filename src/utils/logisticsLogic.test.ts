import { test } from 'vitest';
import assert from 'node:assert/strict';
import {
  CONTACT_LIMITS,
  buildContactWhatsAppUrl,
  calculateQuote,
  filterRatesByRegion,
  lookupShipment,
  roundToHalfKg,
  validateContactForm,
} from './logisticsLogic';
import { INTERNATIONAL_RATES } from '../data/rates';
import { SERVICE_PILLARS } from '../data/services';
import { COURIER_PARTNERS } from '../data/partners';
import { COMPANY, buildWhatsAppUrl } from '../data/company';

test('verified client datasets match exact AS Express specifications', () => {
  assert.equal(INTERNATIONAL_RATES.length, 12);
  assert.equal(SERVICE_PILLARS.length, 4);
  for (const pillar of SERVICE_PILLARS) {
    assert.equal(pillar.subServices.length, 4);
  }
  assert.equal(COURIER_PARTNERS.length, 5);
  assert.equal(
    INTERNATIONAL_RATES.find((r) => r.id === 'uae')?.ratePerKgInr,
    405,
  );
  assert.equal(
    INTERNATIONAL_RATES.find((r) => r.id === 'canada')?.ratePerKgInr,
    975,
  );
});

test('lookupShipment validates empty and malformed AWB IDs without silent fallback', () => {
  const empty = lookupShipment('   ');
  assert.equal(empty.ok, false);

  const tooShort = lookupShipment('123');
  assert.equal(tooShort.ok, false);

  const badChars = lookupShipment('ASE!@#DEL');
  assert.equal(badChars.ok, false);
});

test('lookupShipment resolves ASE2026DEL with 5-step milestone timeline', () => {
  const res = lookupShipment('ase2026del');
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.shipment.awb, 'ASE2026DEL');
    assert.equal(res.shipment.milestones.length, 5);
    assert.equal(res.shipment.milestones[0].title, 'Pickup Scheduled');
    assert.equal(res.shipment.milestones[1].title, 'Sarai Jullena Hub');
    assert.equal(res.shipment.milestones[2].title, 'Customs Cleared');
    assert.equal(res.shipment.milestones[3].title, 'In Transit');
    assert.equal(res.shipment.milestones[4].title, 'Delivered');
  }
});

test('calculateQuote handles actual vs volumetric weight, mode, and WhatsApp URL', () => {
  assert.equal(roundToHalfKg(2.1), 2.5);
  assert.equal(roundToHalfKg(0.1), 0.5);

  const actualQuote = calculateQuote({
    destinationId: 'uae',
    actualWeightKg: 4,
    lengthCm: 20,
    widthCm: 20,
    heightCm: 20, // 8000 / 5000 = 1.6 kg < 4 kg
    shipmentMode: 'Personal / Student Parcel',
  });
  assert.equal(actualQuote.billedBasis, 'actual');
  assert.equal(actualQuote.chargeableWeightKg, 4);
  assert.equal(actualQuote.estimatedTotalInr, 1620);
  assert.ok(
    actualQuote.whatsappUrl.startsWith('https://wa.me/919821653029?text='),
  );
  assert.ok(actualQuote.whatsappMessage.includes('Personal / Student Parcel'));
  assert.ok(actualQuote.whatsappMessage.includes('UAE'));

  const volumetricQuote = calculateQuote({
    destinationId: 'usa',
    actualWeightKg: 2,
    useVolumetric: true,
    lengthCm: 50,
    widthCm: 40,
    heightCm: 30, // 60000 / 5000 = 12 kg > 2 kg
    shipmentMode: 'Business / Bulk Export',
  });
  assert.equal(volumetricQuote.billedBasis, 'volumetric');
  assert.equal(volumetricQuote.chargeableWeightKg, 12);
  assert.equal(volumetricQuote.estimatedTotalInr, 12 * 918);
  assert.ok(volumetricQuote.whatsappMessage.includes('Business / Bulk Export'));
  assert.ok(volumetricQuote.whatsappMessage.includes('12 kg'));

  const volumetricDisabled = calculateQuote({
    destinationId: 'usa',
    actualWeightKg: 2,
    useVolumetric: false,
    lengthCm: 50,
    widthCm: 40,
    heightCm: 30,
  });
  assert.equal(volumetricDisabled.billedBasis, 'actual');
  assert.equal(volumetricDisabled.chargeableWeightKg, 2);
  assert.equal(volumetricDisabled.volumetricWeightKg, 0);
});

test('filterRatesByRegion partitions all 12 international lanes accurately', () => {
  assert.equal(filterRatesByRegion(INTERNATIONAL_RATES, 'All').length, 12);
  assert.equal(filterRatesByRegion(INTERNATIONAL_RATES, 'Europe').length, 3);
  assert.equal(
    filterRatesByRegion(INTERNATIONAL_RATES, 'Asia-Pacific').length,
    6,
  );
  assert.equal(
    filterRatesByRegion(INTERNATIONAL_RATES, 'North America').length,
    2,
  );
  assert.equal(
    filterRatesByRegion(INTERNATIONAL_RATES, 'Middle East').length,
    1,
  );
});

test('validateContactForm rejects missing required inputs and bad AWB without silent bypass', () => {
  const emptyRes = validateContactForm({
    name: '',
    email: 'invalid-email',
    phone: '123',
    inquiryType: 'Track Shipment',
    awbNumber: '!!',
    message: 'short',
  });

  assert.equal(emptyRes.valid, false);
  assert.ok(emptyRes.errors.name);
  assert.ok(emptyRes.errors.email);
  assert.ok(emptyRes.errors.phone);
  assert.ok(emptyRes.errors.awbNumber);
  assert.ok(emptyRes.errors.message);
});

test('validateContactForm accepts valid payload and builds pre-filled WhatsApp URL', () => {
  const payload = {
    name: 'Neha Sharma',
    email: 'neha@nsboutique.in',
    phone: '+91 98110 44556',
    inquiryType: 'B2B Partnership' as const,
    awbNumber: 'ASE2026DEL',
    message:
      'Need recurring weekly air export pickups from Okhla to Dubai and London.',
  };

  const res = validateContactForm(payload);
  assert.equal(res.valid, true);
  assert.deepEqual(res.errors, {});

  const url = buildContactWhatsAppUrl(payload);
  assert.ok(url.startsWith('https://wa.me/919821653029?text='));
  assert.ok(decodeURIComponent(url).includes('Neha Sharma'));
  assert.ok(decodeURIComponent(url).includes('B2B Partnership'));
  assert.ok(decodeURIComponent(url).includes('ASE2026DEL'));
});

test('lookupShipment is deterministic for any valid AWB and keeps one active stage', () => {
  const first = lookupShipment('awb-778812');
  const second = lookupShipment('  AWB-778812 ');
  assert.equal(first.ok, true);
  assert.deepEqual(first, second);
  if (first.ok) {
    assert.equal(first.shipment.awb, 'AWB-778812');
    assert.equal(first.shipment.milestones.length, 5);
    const current = first.shipment.milestones.filter(
      (m) => m.status === 'current',
    );
    assert.ok(current.length <= 1);
    assert.equal(first.shipment.milestones[0].status, 'completed');
  }
});

test('calculateQuote falls back to the first corridor for an unknown destination', () => {
  const quote = calculateQuote({
    destinationId: 'atlantis',
    actualWeightKg: 1,
  });
  assert.equal(quote.corridor.id, INTERNATIONAL_RATES[0].id);
  assert.equal(quote.chargeableWeightKg, 1);
});

test('buildWhatsAppUrl returns the bare chat link for blank messages', () => {
  assert.equal(
    buildWhatsAppUrl('   '),
    `https://wa.me/${COMPANY.whatsappNumber}`,
  );
  assert.equal(buildWhatsAppUrl(), `https://wa.me/${COMPANY.whatsappNumber}`);
  assert.equal(
    buildWhatsAppUrl(' hi & bye '),
    `https://wa.me/${COMPANY.whatsappNumber}?text=hi%20%26%20bye`,
  );
});

test('calculateQuote treats non-finite or negative inputs as not given (regression)', () => {
  // Before the fix a typed "1e400" dimension became Infinity and the quote
  // read "₹Infinity"; a NaN weight produced "₹NaN".
  const huge = calculateQuote({
    destinationId: 'uae',
    actualWeightKg: 3,
    lengthCm: Number.POSITIVE_INFINITY,
    widthCm: 40,
    heightCm: 40,
  });
  assert.equal(huge.billedBasis, 'actual');
  assert.equal(huge.volumetricWeightKg, 0);
  assert.ok(Number.isFinite(huge.estimatedTotalInr));

  const nan = calculateQuote({
    destinationId: 'uae',
    actualWeightKg: Number.NaN,
  });
  assert.equal(nan.chargeableWeightKg, 0.5);
  assert.ok(Number.isFinite(nan.estimatedTotalInr));

  const negative = calculateQuote({
    destinationId: 'uae',
    actualWeightKg: 2,
    lengthCm: -50,
    widthCm: 50,
    heightCm: 50,
  });
  assert.equal(negative.volumetricWeightKg, 0);
});

test('validateContactForm enforces upper length limits', () => {
  const base = {
    name: 'Rahul Mehta',
    email: 'rahul@example.com',
    phone: '+91 98111 22334',
    inquiryType: 'Get a Quote' as const,
    awbNumber: '',
    message: 'Ten-plus characters of shipment detail.',
  };
  assert.equal(validateContactForm(base).valid, true);

  const tooLong = validateContactForm({
    ...base,
    name: 'x'.repeat(CONTACT_LIMITS.name + 1),
    email: `${'a'.repeat(CONTACT_LIMITS.email)}@example.com`,
    phone: `+91 98111 22334 ${' '.repeat(CONTACT_LIMITS.phone)}x`,
    message: 'y'.repeat(CONTACT_LIMITS.message + 1),
  });
  assert.equal(tooLong.valid, false);
  assert.ok(tooLong.errors.name);
  assert.ok(tooLong.errors.email);
  assert.ok(tooLong.errors.message);
  assert.ok(tooLong.errors.phone);

  const atLimit = validateContactForm({
    ...base,
    name: 'x'.repeat(CONTACT_LIMITS.name),
    message: 'y'.repeat(CONTACT_LIMITS.message),
  });
  assert.equal(atLimit.valid, true);
});
