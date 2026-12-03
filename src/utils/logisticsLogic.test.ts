import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildContactWhatsAppUrl,
  calculateQuote,
  computeTelemetryState,
  evaluateWhooshTrigger,
  filterRatesByRegion,
  getNextSlideIndex,
  lookupShipment,
  roundToHalfKg,
  validateContactForm,
} from './logisticsLogic';
import { INTERNATIONAL_RATES } from '../data/rates';
import { SERVICE_PILLARS } from '../data/services';
import { COURIER_PARTNERS } from '../data/partners';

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
  assert.ok(actualQuote.whatsappUrl.startsWith('https://wa.me/919821653029?text='));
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
  assert.equal(filterRatesByRegion(INTERNATIONAL_RATES, 'Asia-Pacific').length, 6);
  assert.equal(filterRatesByRegion(INTERNATIONAL_RATES, 'North America').length, 2);
  assert.equal(filterRatesByRegion(INTERNATIONAL_RATES, 'Middle East').length, 1);
});

test('computeTelemetryState clamps speed 00-42 km/h and updates active leg', () => {
  const top = computeTelemetryState(0, 2000, 0);
  assert.equal(top.speedDisplay, '00 km/h');
  assert.equal(top.activeLeg, 'DEL HUB');

  const road = computeTelemetryState(500, 2000, 1200);
  assert.equal(road.activeLeg, 'ROAD');
  assert.ok(road.speedKmh > 0 && road.speedKmh <= 42);

  const maxSpeed = computeTelemetryState(1800, 2000, 9000);
  assert.equal(maxSpeed.speedDisplay, '42 km/h');
  assert.equal(maxSpeed.activeLeg, 'AIR');

  const landmarkRoad = computeTelemetryState(1200, 2000, 300, 'ROAD');
  assert.equal(landmarkRoad.activeLeg, 'ROAD');
});

test('evaluateWhooshTrigger fires once at 50% crossing and resets below 20%', () => {
  assert.deepEqual(evaluateWhooshTrigger(0.3, false), {
    shouldPlay: false,
    nextTriggered: false,
  });
  assert.deepEqual(evaluateWhooshTrigger(0.52, false), {
    shouldPlay: true,
    nextTriggered: true,
  });
  assert.deepEqual(evaluateWhooshTrigger(0.75, true), {
    shouldPlay: false,
    nextTriggered: true,
  });
  assert.deepEqual(evaluateWhooshTrigger(0.15, true), {
    shouldPlay: false,
    nextTriggered: false,
  });
});

test('getNextSlideIndex wraps cleanly in both directions', () => {
  assert.equal(getNextSlideIndex(0, 1, 3), 1);
  assert.equal(getNextSlideIndex(2, 1, 3), 0);
  assert.equal(getNextSlideIndex(0, -1, 3), 2);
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
    message: 'Need recurring weekly air export pickups from Okhla to Dubai and London.',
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
