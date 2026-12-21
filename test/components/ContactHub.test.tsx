import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ContactHub from '@/src/components/ContactHub';
import { COMPANY } from '@/src/data/company';

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Full Name'), 'Rahul Mehta');
  await user.type(screen.getByLabelText('Phone / WhatsApp'), '+91 98111 22334');
  await user.type(screen.getByLabelText('Email Address'), 'rahul@example.com');
  await user.selectOptions(
    screen.getByLabelText('Inquiry Type'),
    'B2B Partnership',
  );
  await user.type(
    screen.getByLabelText(/Shipment Details/),
    '12 kg commercial parcel from New Delhi to London',
  );
}

describe('ContactHub form', () => {
  it('shows a message for every invalid field and does not confirm', async () => {
    const user = userEvent.setup();
    render(<ContactHub />);

    await user.click(screen.getByRole('button', { name: /Send Request/ }));

    expect(screen.getByText(/at least 2 characters/)).toBeInTheDocument();
    expect(
      screen.getByText('Please enter a valid email address.'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Please enter a valid phone or WhatsApp number.'),
    ).toBeInTheDocument();
    expect(screen.getByText(/at least 10 characters/)).toBeInTheDocument();
    expect(screen.queryByText(/Request Logged/)).not.toBeInTheDocument();
  });

  it('clears a field error as soon as that field is edited', async () => {
    const user = userEvent.setup();
    render(<ContactHub />);

    await user.click(screen.getByRole('button', { name: /Send Request/ }));
    expect(screen.getByText(/at least 2 characters/)).toBeInTheDocument();

    await user.type(screen.getByLabelText('Full Name'), 'R');
    expect(screen.queryByText(/at least 2 characters/)).not.toBeInTheDocument();
    // Other errors stay until their own field changes.
    expect(
      screen.getByText('Please enter a valid email address.'),
    ).toBeInTheDocument();
  });

  it('confirms a valid inquiry with a prefilled WhatsApp link and resets the form', async () => {
    const user = userEvent.setup();
    render(<ContactHub />);

    await fillValidForm(user);
    await user.click(screen.getByRole('button', { name: /Send Request/ }));

    const confirmation = screen
      .getByText(/Request Logged/)
      .closest('div')!.parentElement!;
    const link = within(confirmation).getByRole('link', {
      name: /Open in WhatsApp/,
    });
    const href = link.getAttribute('href')!;
    expect(
      href.startsWith(`https://wa.me/${COMPANY.whatsappNumber}?text=`),
    ).toBe(true);

    const text = decodeURIComponent(href.split('?text=')[1]);
    expect(text).toContain('Name: Rahul Mehta');
    expect(text).toContain('Type: B2B Partnership');
    expect(text).toContain('Email: rahul@example.com');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');

    expect(screen.getByLabelText('Full Name')).toHaveValue('');
    expect(screen.getByLabelText(/Shipment Details/)).toHaveValue('');
  });
});
