import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Modal from './Modal';

describe('Modal', () => {
  it('renders children into document.body', () => {
    const { container } = render(
      <Modal onClose={vi.fn()}>
        <p>Inside</p>
      </Modal>,
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(container).not.toContainElement(dialog);
    expect(screen.getByText('Inside')).toBeInTheDocument();
  });

  it('closes on Escape and backdrop click, not on a click inside', async () => {
    const onClose = vi.fn();
    render(
      <Modal onClose={onClose}>
        <p>Inside</p>
      </Modal>,
    );
    await userEvent.click(screen.getByText('Inside'));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.keyDown(document, { key: 'Escape' });
    await userEvent.click(screen.getByRole('dialog'));
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('locks body scroll and cleans up on unmount', () => {
    document.body.style.overflow = 'auto';
    const onClose = vi.fn();
    const { unmount } = render(<Modal onClose={onClose}>x</Modal>);
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('auto');
    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).not.toHaveBeenCalled();
  });
});
