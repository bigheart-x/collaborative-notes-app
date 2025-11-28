// Tests for useNotes hook
// Verifies note state management functionality

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import { useNotes } from '../useNotes';
import { Note } from '../../types';
import * as storage from '../../utils/storage';

// Mock storage module
vi.mock('../../utils/storage', () => ({
  loadNotes: vi.fn(() => []),
  saveNotes: vi.fn(),
  generateId: vi.fn(() => 'test-id-123'),
}));

describe('useNotes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('loads notes on mount', async () => {
    const mockNotes: Note[] = [
      {
        id: '1',
        title: 'Test Note',
        content: '<p>Content</p>',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
      },
    ];

    vi.mocked(storage.loadNotes).mockReturnValue(mockNotes);

    const { result } = renderHook(() => useNotes());

    // Wait for loading to complete
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current.notes).toEqual(mockNotes);
  });

  it('creates a new note', async () => {
    // Ensure loadNotes returns empty array for this test
    vi.mocked(storage.loadNotes).mockReturnValue([]);

    const { result } = renderHook(() => useNotes());

    // Wait for initial load to complete
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
      expect(result.current.notes).toHaveLength(0);
    });

    let newId: string;
    act(() => {
      newId = result.current.createNote();
      expect(newId).toBe('test-id-123');
    });

    // Wait for state to update after creating note
    await waitFor(() => {
      expect(result.current.notes).toHaveLength(1);
    });

    expect(result.current.notes[0].id).toBe('test-id-123');
    expect(result.current.notes[0].title).toBe('Untitled Note');
    expect(storage.saveNotes).toHaveBeenCalled();
  });

  it('deletes a note', async () => {
    const mockNotes: Note[] = [
      {
        id: '1',
        title: 'Note 1',
        content: '<p>Content</p>',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
      },
      {
        id: '2',
        title: 'Note 2',
        content: '<p>Content</p>',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
      },
    ];

    vi.mocked(storage.loadNotes).mockReturnValue(mockNotes);
    const { result } = renderHook(() => useNotes());

    // Wait for initial load to complete
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.deleteNote('1');
    });

    expect(result.current.notes).toHaveLength(1);
    expect(result.current.notes[0].id).toBe('2');
  });

  it('updates a note', async () => {
    const mockNotes: Note[] = [
      {
        id: '1',
        title: 'Original Title',
        content: '<p>Original</p>',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
      },
    ];

    vi.mocked(storage.loadNotes).mockReturnValue(mockNotes);
    const { result } = renderHook(() => useNotes());

    // Wait for initial load to complete
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    act(() => {
      result.current.updateNote('1', { title: 'Updated Title' });
    });

    expect(result.current.notes[0].title).toBe('Updated Title');
    expect(result.current.notes[0].version).toBe(2);
  });

  it('gets a specific note by ID', async () => {
    const mockNotes: Note[] = [
      {
        id: '1',
        title: 'Note 1',
        content: '<p>Content</p>',
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: 1,
      },
    ];

    vi.mocked(storage.loadNotes).mockReturnValue(mockNotes);
    const { result } = renderHook(() => useNotes());

    // Wait for initial load to complete
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    const note = result.current.getNote('1');
    expect(note).toEqual(mockNotes[0]);
    expect(result.current.getNote('2')).toBeUndefined();
  });
});

