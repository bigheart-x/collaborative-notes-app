// Context for sharing notes state
// Prevents each component from having its own state instance

import React, { createContext, useContext, ReactNode } from 'react';
import { useNotes } from '../hooks/useNotes';

interface NotesContextType {
  notes: ReturnType<typeof useNotes>;
}

const NotesContext = createContext<NotesContextType | undefined>(undefined);

export const NotesProvider = ({ children }: { children: ReactNode }) => {
  const notes = useNotes();

  return (
    <NotesContext.Provider value={{ notes }}>
      {children}
    </NotesContext.Provider>
  );
};

export const useNotesContext = () => {
  const context = useContext(NotesContext);
  if (context === undefined) {
    throw new Error('useNotesContext must be used within a NotesProvider');
  }
  return context.notes;
};

