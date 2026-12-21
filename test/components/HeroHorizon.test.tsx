import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import HeroHorizon from '@/src/components/HeroHorizon';

function setup() {
  const onTrackSuccess = vi.fn();
  const onOpenQuote = vi.fn();
  render(
    <HeroHorizon onTrackSuccess={onTrackSuccess} onOpenQuote={onOpenQuote} />,
  );
  return { user: userEvent.setup(), onTrackSuccess, onOpenQuote };
}

describe('HeroHorizon AWB tracking', () => {
  it('rejects an empty AWB with an alert and does not open tracking', async () => {
    const { user, onTrackSuccess } = setup();

    await user.click(screen.getByRole('button', { name: 'Track' }));

    expect(screen.getByRole('alert')).toHaveTextContent(/Enter an AWB/);
    expect(onTrackSuccess).not.toHaveBeenCalled();
  });

  it('rejects malformed AWB IDs', async () => {
    const { user, onTrackSuccess } = setup();

    await user.type(
      screen.getByLabelText('Enter AWB or Tracking ID'),
      'AB!@#12',
    );
    await user.click(screen.getByRole('button', { name: 'Track' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      /6–18 letters or digits/,
    );
    expect(onTrackSuccess).not.toHaveBeenCalled();
  });

  it('normalises input and passes the shipment to the drawer', async () => {
    const { user, onTrackSuccess } = setup();

    await user.type(
      screen.getByLabelText('Enter AWB or Tracking ID'),
      ' ase2026del{Enter}',
    );

    expect(onTrackSuccess).toHaveBeenCalledTimes(1);
    expect(onTrackSuccess.mock.calls[0][0]).toMatchObject({
      awb: 'ASE2026DEL',
      corridorCode: 'DEL → LHR',
    });
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('clears the error once the user edits the field', async () => {
    const { user } = setup();

    await user.click(screen.getByRole('button', { name: 'Track' }));
    expect(screen.getByRole('alert')).toBeInTheDocument();

    await user.type(screen.getByLabelText('Enter AWB or Tracking ID'), 'A');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('opens the quote modal from the Quote button', async () => {
    const { user, onOpenQuote } = setup();
    await user.click(screen.getByRole('button', { name: /Quote/ }));
    expect(onOpenQuote).toHaveBeenCalledTimes(1);
  });
});
