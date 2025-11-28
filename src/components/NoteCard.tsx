// Note card - shows note preview in the list

import React, { memo, useMemo } from 'react';
import { Note } from '../types';
import { formatDate } from '../utils/storage';

interface NoteCardProps {
  note: Note;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

const NoteCard = memo(({ note, onSelect, onDelete }: NoteCardProps) => {
  // Get text preview from HTML
  const preview = useMemo(() => {
    const div = document.createElement('div');
    div.innerHTML = note.content;
    const text = div.textContent || div.innerText || '';
    return text.length > 100 ? text.substring(0, 100) + '...' : text;
  }, [note.content]);

  const formattedDate = useMemo(() => formatDate(note.updatedAt), [note.updatedAt]);

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent triggering onSelect
    if (window.confirm('Are you sure you want to delete this note?')) {
      onDelete(note.id);
    }
  };

  return (
    <div className="note-card" onClick={() => onSelect(note.id)}>
      <div className="note-card-header">
        <h3 className="note-card-title">{note.title || 'Untitled'}</h3>
        <button
          className="delete-btn"
          onClick={handleDelete}
          title="Delete note"
          aria-label="Delete note"
        >
          ×
        </button>
      </div>
      <p className="note-card-preview">{preview}</p>
      <span className="note-card-time">{formattedDate}</span>
    </div>
  );
});

NoteCard.displayName = 'NoteCard';

export default NoteCard;

