import { beforeEach, describe, expect, it, vi } from 'vitest';
import { notes } from '../test/fixtures';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn(), delete: vi.fn() }));
const create = vi.hoisted(() => vi.fn((_config?: unknown) => api));

vi.mock('axios', () => ({ default: { create } }));
vi.stubEnv('VITE_NOTEHUB_TOKEN', 'test-token');

const { fetchNotes, createNote, deleteNote } = await import('./noteService');
// Captured right after import: mocks may be cleared between tests
const clientConfig = create.mock.calls[0]?.[0];

describe('noteService', () => {
  beforeEach(() => {
    api.get.mockReset();
    api.post.mockReset();
    api.delete.mockReset();
  });

  it('creates an axios client for NoteHub with a bearer token', () => {
    expect(clientConfig).toEqual({
      baseURL: 'https://notehub-public.goit.study/api',
      headers: { Authorization: 'Bearer test-token' },
    });
  });

  it('fetchNotes sends page, perPage and search', async () => {
    api.get.mockResolvedValue({ data: { notes, totalPages: 3 } });
    const result = await fetchNotes({ page: 2, perPage: 12, search: 'milk' });
    expect(api.get).toHaveBeenCalledWith('/notes', {
      params: { page: 2, perPage: 12, search: 'milk' },
    });
    expect(result).toEqual({ notes, totalPages: 3 });
  });

  it('fetchNotes omits an empty search', async () => {
    api.get.mockResolvedValue({ data: { notes, totalPages: 1 } });
    await fetchNotes({ page: 1, perPage: 12, search: '' });
    expect(api.get).toHaveBeenCalledWith('/notes', { params: { page: 1, perPage: 12 } });
  });

  it('createNote posts a new note and returns the created one', async () => {
    api.post.mockResolvedValue({ data: notes[0] });
    const newNote = {
      title: 'Buy groceries',
      content: 'Milk, bread, eggs',
      tag: 'Shopping',
    } as const;
    await expect(createNote(newNote)).resolves.toEqual(notes[0]);
    expect(api.post).toHaveBeenCalledWith('/notes', newNote);
  });

  it('deleteNote deletes by id and returns the deleted note', async () => {
    api.delete.mockResolvedValue({ data: notes[1] });
    await expect(deleteNote('n2')).resolves.toEqual(notes[1]);
    expect(api.delete).toHaveBeenCalledWith('/notes/n2');
  });
});
