// Type definitions for the notes application

export interface User {
  id: string;
  username: string;
  password?: string; // Optional - only stored in storage, not in context
  createdAt: number;
}

export interface StoredUser extends User {
  password: string; // Required in storage
}

export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: number;
  updatedAt: number;
  version: number; // Used for conflict resolution
  lastEditedBy?: string; // User ID who last edited
}

export interface EditorState {
  content: string;
  selectionStart: number;
  selectionEnd: number;
}

export interface ConflictResolution {
  type: 'merge' | 'theirs' | 'yours';
  resolvedContent: string;
}

export interface NoteEdit {
  noteId: string;
  userId: string;
  username: string;
  timestamp: number;
  content: string;
}

