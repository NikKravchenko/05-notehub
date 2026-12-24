import type { Note } from '../types/note';

export const notes: Note[] = [
  {
    id: 'n1',
    title: 'Buy groceries',
    content: 'Milk, bread, eggs',
    createdAt: '2026-12-01T10:00:00Z',
    updatedAt: '2026-12-01T10:00:00Z',
    tag: 'Shopping',
  },
  {
    id: 'n2',
    title: 'Team sync',
    content: 'Discuss sprint goals',
    createdAt: '2026-12-02T10:00:00Z',
    updatedAt: '2026-12-02T10:00:00Z',
    tag: 'Meeting',
  },
];
