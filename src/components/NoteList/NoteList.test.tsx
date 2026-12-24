import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { deleteNote } from '../../services/noteService';
import { notes } from '../../test/fixtures';
import { renderWithClient } from '../../test/renderWithClient';
import NoteList from './NoteList';

vi.mock('../../services/noteService', () => ({ deleteNote: vi.fn() }));

describe('NoteList', () => {
  it('renders title, content and tag of every note', () => {
    renderWithClient(<NoteList notes={notes} />);
    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(
      within(items[0]).getByRole('heading', { name: 'Buy groceries' }),
    ).toBeInTheDocument();
    expect(within(items[0]).getByText('Milk, bread, eggs')).toBeInTheDocument();
    expect(within(items[1]).getByText('Meeting')).toBeInTheDocument();
  });

  it('deletes a note by id', async () => {
    vi.mocked(deleteNote).mockResolvedValue(notes[1]);
    renderWithClient(<NoteList notes={notes} />);
    const second = screen.getAllByRole('listitem')[1];
    await userEvent.click(within(second).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(vi.mocked(deleteNote).mock.calls[0][0]).toBe('n2'));
  });
});
