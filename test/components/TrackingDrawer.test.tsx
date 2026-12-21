import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import TrackingDrawer from '@/src/components/TrackingDrawer';
import { lookupShipment } from '@/src/utils/logisticsLogic';

function sampleShipment() {
  const result = lookupShipment('ASE2026DEL');
  if (!result.ok) throw new Error('sample AWB should resolve');
  return result.shipment;
}

describe('TrackingDrawer', () => {
  it('renders nothing without a shipment', () => {
    render(<TrackingDrawer shipment={null} onClose={() => {}} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the AWB and all five milestones', () => {
    const shipment = sampleShipment();
    render(<TrackingDrawer shipment={shipment} onClose={() => {}} />);

    expect(screen.getByRole('dialog')).toHaveAccessibleName();
    expect(screen.getAllByText(/ASE2026DEL/).length).toBeGreaterThan(0);
    for (const milestone of shipment.milestones) {
      expect(
        screen.getAllByText(`${milestone.step}. ${milestone.title}`).length,
      ).toBeGreaterThan(0);
    }
  });

  it('closes on Escape', () => {
    const onClose = vi.fn();
    render(<TrackingDrawer shipment={sampleShipment()} onClose={onClose} />);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
