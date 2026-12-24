import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createNote,
  deleteNote,
  fetchNotes,
  type FetchNotesResponse,
} from '../../services/noteService';
import { notes } from '../../test/fixtures';
import { renderWithClient } from '../../test/renderWithClient';
import App from './App';

vi.mock('../../services/noteService', () => ({
  fetchNotes: vi.fn(),
  createNote: vi.fn(),
  deleteNote: vi.fn(),
}));

const response = (totalPages = 1, list = notes): FetchNotesResponse => ({
  notes: list,
  totalPages,
});

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads the first page of own notes on start', async () => {
    vi.mocked(fetchNotes).mockResolvedValue(response());
    renderWithClient(<App />);
    expect(
      await screen.findByRole('heading', { name: 'Buy groceries' }),
    ).toBeInTheDocument();
    expect(fetchNotes).toHaveBeenCalledWith({ page: 1, perPage: 12, search: '' });
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
  });

  it('renders no list when there are no notes', async () => {
    vi.mocked(fetchNotes).mockResolvedValue(response(0, []));
    renderWithClient(<App />);
    expect(await screen.findByText('No notes found')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('shows pagination for several pages and requests the chosen page', async () => {
    vi.mocked(fetchNotes).mockResolvedValue(response(4));
    renderWithClient(<App />);
    await userEvent.click(await screen.findByRole('button', { name: 'Page 2' }));
    await waitFor(() =>
      expect(fetchNotes).toHaveBeenLastCalledWith({ page: 2, perPage: 12, search: '' }),
    );
  });

  it('debounces search and resets to the first page', async () => {
    vi.mocked(fetchNotes).mockResolvedValue(response(4));
    renderWithClient(<App />);
    await userEvent.click(await screen.findByRole('button', { name: 'Page 3' }));
    await waitFor(() =>
      expect(fetchNotes).toHaveBeenLastCalledWith({ page: 3, perPage: 12, search: '' }),
    );
    vi.mocked(fetchNotes).mockClear();

    const input = screen.getByPlaceholderText('Search notes');
    await userEvent.type(input, 'milk');
    expect(input).toHaveValue('milk');
    expect(fetchNotes).not.toHaveBeenCalledWith(expect.objectContaining({ search: 'm' }));
    await waitFor(() =>
      expect(fetchNotes).toHaveBeenLastCalledWith({
        page: 1,
        perPage: 12,
        search: 'milk',
      }),
    );
    expect(fetchNotes).toHaveBeenCalledTimes(1);
  });

  it('opens and closes the create form in a modal', async () => {
    vi.mocked(fetchNotes).mockResolvedValue(response());
    renderWithClient(<App />);
    await userEvent.click(screen.getByRole('button', { name: 'Create note +' }));
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('shows the loader and an error message', async () => {
    vi.mocked(fetchNotes).mockRejectedValue(new Error('403'));
    renderWithClient(<App />);
    expect(screen.getByText('Loading notes...')).toBeInTheDocument();
    expect(
      await screen.findByText('Could not load notes. Please try again later.'),
    ).toBeInTheDocument();
  });

  it('refetches notes after deleting a note', async () => {
    vi.mocked(fetchNotes).mockResolvedValue(response());
    vi.mocked(deleteNote).mockResolvedValue(notes[0]);
    renderWithClient(<App />);
    const first = (await screen.findAllByRole('listitem'))[0];
    expect(fetchNotes).toHaveBeenCalledTimes(1);
    await userEvent.click(within(first).getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(fetchNotes).toHaveBeenCalledTimes(2));
  });

  it('refetches notes and closes the modal after creating a note', async () => {
    vi.mocked(fetchNotes).mockResolvedValue(response());
    vi.mocked(createNote).mockResolvedValue(notes[0]);
    renderWithClient(<App />);
    await screen.findAllByRole('listitem');
    await userEvent.click(screen.getByRole('button', { name: 'Create note +' }));
    await userEvent.type(screen.getByLabelText('Title'), 'New note');
    await userEvent.click(screen.getByRole('button', { name: 'Create note' }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    await waitFor(() => expect(fetchNotes).toHaveBeenCalledTimes(2));
  });
});
