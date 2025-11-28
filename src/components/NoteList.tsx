// Note list with lazy loading
// Renders 10 at a time to keep things fast

import React, { memo, useMemo, useState, useCallback } from 'react';
import { Note } from '../types';
import NoteCard from './NoteCard';

interface NoteListProps {
  notes: Note[];
  onSelectNote: (id: string) => void;
  onDeleteNote: (id: string) => void;
}

const INITIAL_RENDER_COUNT = 10;
const LOAD_MORE_COUNT = 10;

const NoteList = memo(({ notes, onSelectNote, onDeleteNote }: NoteListProps) => {
  const [visibleCount, setVisibleCount] = useState(INITIAL_RENDER_COUNT);

  // Sort by most recent first
  const sortedNotes = useMemo(() => {
    return [...notes].sort((a, b) => b.updatedAt - a.updatedAt);
  }, [notes]);

  const visibleNotes = useMemo(() => {
    return sortedNotes.slice(0, visibleCount);
  }, [sortedNotes, visibleCount]);

  const handleLoadMore = useCallback(() => {
    setVisibleCount((prev) => Math.min(prev + LOAD_MORE_COUNT, sortedNotes.length));
  }, [sortedNotes.length]);

  const hasMore = visibleCount < sortedNotes.length;

  if (notes.length === 0) {
    return (
      <div className="empty-state">
        <p>No notes yet. Create your first note!</p>
      </div>
    );
  }

  return (
    <div className="note-list">
      {visibleNotes.map((note) => (
        <NoteCard
          key={note.id}
          note={note}
          onSelect={onSelectNote}
          onDelete={onDeleteNote}
        />
      ))}
      {hasMore && (
        <button className="load-more-btn" onClick={handleLoadMore}>
          Load More ({sortedNotes.length - visibleCount} remaining)
        </button>
      )}
    </div>
  );
});

NoteList.displayName = 'NoteList';

export default NoteList;

