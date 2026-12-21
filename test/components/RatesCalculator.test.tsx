import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RatesCalculator from '@/src/components/RatesCalculator';
import { INTERNATIONAL_RATES } from '@/src/data/rates';

function bookingMessage(): string {
  const link = screen
    .getAllByRole('link')
    .find((a) => a.getAttribute('href')?.startsWith('https://wa.me/'));
  expect(link).toBeDefined();
  return decodeURIComponent(link!.getAttribute('href')!.split('?text=')[1]);
}

const rate = (id: string) => INTERNATIONAL_RATES.find((r) => r.id === id)!;

describe('RatesCalculator', () => {
  it('prices the default corridor on actual weight', () => {
    render(<RatesCalculator />);
    const uae = rate('uae');

    const message = bookingMessage();
    expect(message).toContain(`Destination: ${uae.country}`);
    expect(message).toContain('Chargeable Weight: 5 kg (actual)');
    expect(message).toContain(
      `₹${(5 * uae.ratePerKgInr).toLocaleString('en-IN')}`,
    );
  });

  it('reprices when the destination changes and reports it upward', async () => {
    const user = userEvent.setup();
    const onSelectDestination = vi.fn();
    render(<RatesCalculator onSelectDestination={onSelectDestination} />);

    await user.selectOptions(
      screen.getByLabelText('Destination Country'),
      'canada',
    );

    const canada = rate('canada');
    expect(onSelectDestination).toHaveBeenCalledWith('canada');
    expect(bookingMessage()).toContain(
      `₹${(5 * canada.ratePerKgInr).toLocaleString('en-IN')}`,
    );
  });

  it('bills volumetric weight once box dimensions are enabled and heavier', async () => {
    const user = userEvent.setup();
    render(<RatesCalculator />);

    const toggle = screen.getByRole('button', { name: /box dimensions/ });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await user.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'true');

    // Defaults 35 x 30 x 25 cm / 5000 = 5.25 kg, rounded up to 5.5 kg.
    const uae = rate('uae');
    const message = bookingMessage();
    expect(message).toContain('Chargeable Weight: 5.5 kg (volumetric)');
    expect(message).toContain(
      `₹${Math.round(5.5 * uae.ratePerKgInr).toLocaleString('en-IN')}`,
    );
  });

  it('includes the selected shipment type in the booking message', async () => {
    const user = userEvent.setup();
    render(<RatesCalculator />);

    await user.click(screen.getByRole('button', { name: 'Business' }));

    expect(bookingMessage()).toContain('Mode: Business / Bulk Export');
  });
});
