import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createNote } from '../../services/noteService';
import { notes } from '../../test/fixtures';
import { renderWithClient } from '../../test/renderWithClient';
import NoteForm from './NoteForm';

vi.mock('../../services/noteService', () => ({ createNote: vi.fn() }));

describe('NoteForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the required fields and buttons', () => {
    renderWithClient(<NoteForm onClose={vi.fn()} />);
    expect(screen.getByLabelText('Title')).toHaveAttribute('name', 'title');
    expect(screen.getByLabelText('Content')).toHaveAttribute('rows', '8');
    const select = screen.getByLabelText('Tag');
    expect(
      [...select.querySelectorAll('option')].map((option) => option.textContent),
    ).toEqual(['Todo', 'Work', 'Personal', 'Meeting', 'Shopping']);
    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveAttribute(
      'type',
      'button',
    );
    expect(screen.getByRole('button', { name: 'Create note' })).toHaveAttribute(
      'type',
      'submit',
    );
  });

  it('validates the title and content', async () => {
    renderWithClient(<NoteForm onClose={vi.fn()} />);
    await userEvent.click(screen.getByRole('button', { name: 'Create note' }));
    expect(await screen.findByText('Title is required')).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText('Title'), 'ab');
    await userEvent.tab();
    expect(
      await screen.findByText('Title must be at least 3 characters'),
    ).toBeInTheDocument();

    await userEvent.clear(screen.getByLabelText('Title'));
    await userEvent.type(screen.getByLabelText('Title'), 'x'.repeat(51));
    await userEvent.tab();
    expect(
      await screen.findByText('Title must be at most 50 characters'),
    ).toBeInTheDocument();

    await userEvent.click(screen.getByLabelText('Content'));
    await userEvent.paste('y'.repeat(501));
    await userEvent.tab();
    expect(
      await screen.findByText('Content must be at most 500 characters'),
    ).toBeInTheDocument();
    expect(createNote).not.toHaveBeenCalled();
  });

  it('creates a note and closes the form', async () => {
    vi.mocked(createNote).mockResolvedValue(notes[0]);
    const onClose = vi.fn();
    renderWithClient(<NoteForm onClose={onClose} />);
    await userEvent.type(screen.getByLabelText('Title'), 'Buy groceries');
    await userEvent.type(screen.getByLabelText('Content'), 'Milk, bread, eggs');
    await userEvent.selectOptions(screen.getByLabelText('Tag'), 'Shopping');
    await userEvent.click(screen.getByRole('button', { name: 'Create note' }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(vi.mocked(createNote).mock.calls[0][0]).toEqual({
      title: 'Buy groceries',
      content: 'Milk, bread, eggs',
      tag: 'Shopping',
    });
  });

  it('closes without a request on Cancel', async () => {
    const onClose = vi.fn();
    renderWithClient(<NoteForm onClose={onClose} />);
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(onClose).toHaveBeenCalled();
    expect(createNote).not.toHaveBeenCalled();
  });
});
