import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import QuoteModal from '@/src/components/QuoteModal';

describe('QuoteModal', () => {
  it('renders nothing while closed', () => {
    render(<QuoteModal open={false} onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('is a labelled modal dialog that closes on Escape and on the close button', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<QuoteModal open onClose={onClose} />);

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    await user.click(
      screen.getByRole('button', { name: 'Close quote estimator' }),
    );
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('switches to volumetric billing when the box outweighs the parcel', async () => {
    const user = userEvent.setup();
    render(
      <QuoteModal open initialServiceLabel="Air Express" onClose={() => {}} />,
    );

    await user.type(screen.getByLabelText('Length in cm'), '60');
    await user.type(screen.getByLabelText('Width in cm'), '50');
    await user.type(screen.getByLabelText('Height in cm'), '40');

    // 60 * 50 * 40 / 5000 = 24 kg > 5 kg default.
    expect(screen.getByText('24.00 kg')).toBeInTheDocument();
    const link = screen
      .getAllByRole('link')
      .find((a) => a.getAttribute('href')?.startsWith('https://wa.me/'))!;
    const message = decodeURIComponent(
      link.getAttribute('href')!.split('?text=')[1],
    );
    expect(message).toContain('[Air Express]');
    expect(message).toContain('Chargeable Weight: 24 kg (volumetric)');
  });
});
