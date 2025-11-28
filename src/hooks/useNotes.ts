// Hook for managing notes state

import { useState, useEffect, useCallback } from 'react';
import { Note } from '../types';
import { loadNotes, saveNotes, generateId } from '../utils/storage';

export const useNotes = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadedNotes = loadNotes();
    setNotes(loadedNotes);
    setLoading(false);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    if (!loading) {
      saveNotes(notes);
    }
  }, [notes, loading]);

  const createNote = useCallback(() => {
    const newNote: Note = {
      id: generateId(),
      title: 'Untitled Note',
      content: '<p></p>',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: 1,
    };
    setNotes((prev) => {
      const updated = [newNote, ...prev];
      // Save immediately to localStorage to ensure it's available
      saveNotes(updated);
      return updated;
    });
    return newNote.id;
  }, []);

  const deleteNote = useCallback((id: string) => {
    setNotes((prev) => prev.filter((note) => note.id !== id));
  }, []);

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    setNotes((prev) =>
      prev.map((note) =>
        note.id === id
          ? { 
              ...note, 
              ...updates, 
              updatedAt: Date.now(), 
              version: note.version + 1,
              lastEditedBy: updates.lastEditedBy || note.lastEditedBy,
            }
          : note
      )
    );
  }, []);

  const getNote = useCallback(
    (id: string) => {
      return notes.find((note) => note.id === id);
    },
    [notes]
  );

  return {
    notes,
    loading,
    createNote,
    deleteNote,
    updateNote,
    getNote,
  };
};

