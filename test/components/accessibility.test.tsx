import { useState } from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ContactHub from '@/src/components/ContactHub';
import HeroHorizon from '@/src/components/HeroHorizon';
import QuoteModal from '@/src/components/QuoteModal';
import RatesCalculator from '@/src/components/RatesCalculator';
import { CONTACT_LIMITS } from '@/src/utils/logisticsLogic';

describe('contact form accessibility', () => {
  it('marks invalid fields, links their messages and focuses the first one', async () => {
    const user = userEvent.setup();
    render(<ContactHub />);

    await user.type(screen.getByLabelText('Full Name'), 'Rahul Mehta');
    await user.click(screen.getByRole('button', { name: /Send Request/ }));

    const name = screen.getByLabelText('Full Name');
    const phone = screen.getByLabelText('Phone / WhatsApp');
    expect(name).not.toHaveAttribute('aria-invalid');
    expect(phone).toHaveAttribute('aria-invalid', 'true');
    expect(phone).toHaveAccessibleDescription(
      'Please enter a valid phone or WhatsApp number.',
    );
    expect(phone).toHaveFocus();
  });

  it('declares autocomplete hints and length limits', () => {
    render(<ContactHub />);
    expect(screen.getByLabelText('Full Name')).toHaveAttribute(
      'autocomplete',
      'name',
    );
    expect(screen.getByLabelText('Email Address')).toHaveAttribute(
      'autocomplete',
      'email',
    );
    expect(screen.getByLabelText('Phone / WhatsApp')).toHaveAttribute(
      'autocomplete',
      'tel',
    );
    expect(screen.getByLabelText(/Shipment Details/)).toHaveAttribute(
      'maxlength',
      String(CONTACT_LIMITS.message),
    );
  });

  it('announces the confirmation through a polite live region', async () => {
    render(<ContactHub />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite');
  });
});

describe('hero tracking accessibility', () => {
  it('ties the AWB error message to the input', async () => {
    const user = userEvent.setup();
    render(<HeroHorizon onOpenQuote={() => {}} onTrackSuccess={() => {}} />);

    await user.click(screen.getByRole('button', { name: 'Track' }));

    const input = screen.getByLabelText('Enter AWB or Tracking ID');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(/Enter an AWB/);
  });
});

describe('rates calculator accessibility', () => {
  it('labels the box dimension inputs and exposes toggle state', async () => {
    const user = userEvent.setup();
    render(<RatesCalculator />);

    const personal = screen.getByRole('button', { name: 'Personal' });
    const business = screen.getByRole('button', { name: 'Business' });
    expect(personal).toHaveAttribute('aria-pressed', 'true');
    expect(business).toHaveAttribute('aria-pressed', 'false');
    await user.click(business);
    expect(business).toHaveAttribute('aria-pressed', 'true');

    await user.click(screen.getByRole('button', { name: /box dimensions/ }));
    expect(screen.getByLabelText('Length (cm)')).toHaveValue(35);
    expect(screen.getByLabelText('Width (cm)')).toHaveValue(30);
    expect(screen.getByLabelText('Height (cm)')).toHaveValue(25);

    expect(screen.getByLabelText(/Weight/)).toHaveAttribute(
      'aria-valuetext',
      '5.0 kg',
    );
  });
});

function QuoteHarness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Open quote
      </button>
      <QuoteModal open={open} onClose={() => setOpen(false)} />
    </>
  );
}

describe('dialog focus management', () => {
  it('moves focus into the dialog, keeps Tab inside and restores it on close', async () => {
    const user = userEvent.setup();
    render(<QuoteHarness />);

    const opener = screen.getByRole('button', { name: 'Open quote' });
    await user.click(opener);

    const close = screen.getByRole('button', { name: 'Close quote estimator' });
    expect(close).toHaveFocus();

    // Shift+Tab from the first control wraps to the last one in the dialog.
    await user.tab({ shift: true });
    const dialog = screen.getByRole('dialog');
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
    expect(document.activeElement).not.toBe(close);

    // Tab from the last control wraps back to the first.
    await user.tab();
    expect(close).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(opener).toHaveFocus();
    await waitFor(() =>
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument(),
    );
  });
});
