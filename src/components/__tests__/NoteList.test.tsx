// Tests for NoteList component
// Verifies lazy loading functionality and rendering behavior

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import NoteList from '../NoteList';
import { Note } from '../../types';

// Create mock notes for testing
const createMockNote = (id: string, title: string, updatedAt: number): Note => ({
  id,
  title,
  content: `<p>Content for ${title}</p>`,
  createdAt: Date.now() - 86400000,
  updatedAt,
  version: 1,
});

describe('NoteList', () => {
  const mockOnSelect = vi.fn();
  const mockOnDelete = vi.fn();

  it('renders empty state when no notes', () => {
    render(<NoteList notes={[]} onSelectNote={mockOnSelect} onDeleteNote={mockOnDelete} />);
    expect(screen.getByText('No notes yet. Create your first note!')).toBeInTheDocument();
  });

  it('renders initial 10 notes', () => {
    const notes = Array.from({ length: 15 }, (_, i) =>
      createMockNote(`note-${i}`, `Note ${i}`, Date.now() - i * 1000)
    );

    render(<NoteList notes={notes} onSelectNote={mockOnSelect} onDeleteNote={mockOnDelete} />);

    // Should render first 10 notes
    expect(screen.getByText('Note 0')).toBeInTheDocument();
    expect(screen.getByText('Note 9')).toBeInTheDocument();
    // Should not render note 10 yet
    expect(screen.queryByText('Note 10')).not.toBeInTheDocument();
  });

  it('shows load more button when there are more notes', () => {
    const notes = Array.from({ length: 15 }, (_, i) =>
      createMockNote(`note-${i}`, `Note ${i}`, Date.now() - i * 1000)
    );

    render(<NoteList notes={notes} onSelectNote={mockOnSelect} onDeleteNote={mockOnDelete} />);

    expect(screen.getByText(/Load More/)).toBeInTheDocument();
    expect(screen.getByText(/5 remaining/)).toBeInTheDocument();
  });

  it('loads more notes when load more button is clicked', () => {
    const notes = Array.from({ length: 15 }, (_, i) =>
      createMockNote(`note-${i}`, `Note ${i}`, Date.now() - i * 1000)
    );

    render(<NoteList notes={notes} onSelectNote={mockOnSelect} onDeleteNote={mockOnDelete} />);

    const loadMoreBtn = screen.getByText(/Load More/);
    fireEvent.click(loadMoreBtn);

    // Should now show note 10
    expect(screen.getByText('Note 10')).toBeInTheDocument();
    // Should show note 14 (all notes loaded)
    expect(screen.getByText('Note 14')).toBeInTheDocument();
    // Button should disappear when all notes are loaded
    expect(screen.queryByText(/Load More/)).not.toBeInTheDocument();
  });

  it('hides load more button when all notes are loaded', () => {
    const notes = Array.from({ length: 5 }, (_, i) =>
      createMockNote(`note-${i}`, `Note ${i}`, Date.now() - i * 1000)
    );

    render(<NoteList notes={notes} onSelectNote={mockOnSelect} onDeleteNote={mockOnDelete} />);

    expect(screen.queryByText(/Load More/)).not.toBeInTheDocument();
  });

  it('sorts notes by updatedAt (most recent first)', () => {
    const now = Date.now();
    const notes = [
      createMockNote('old', 'Old Note', now - 10000),
      createMockNote('new', 'New Note', now - 1000),
      createMockNote('middle', 'Middle Note', now - 5000),
    ];

    render(<NoteList notes={notes} onSelectNote={mockOnSelect} onDeleteNote={mockOnDelete} />);

    const noteElements = screen.getAllByText(/Note/);
    // Most recent should be first
    expect(noteElements[0].textContent).toContain('New Note');
  });
});

