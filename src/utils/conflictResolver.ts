// Conflict resolution logic
// Simple approach - could use operational transformation for better merging

import { Note, ConflictResolution } from '../types';

// Check if versions conflict
export const hasConflict = (localNote: Note, remoteNote: Note): boolean => {
  return localNote.version !== remoteNote.version && 
         localNote.updatedAt < remoteNote.updatedAt;
};

// Resolve conflict based on user choice
export const resolveConflict = (
  localNote: Note,
  remoteNote: Note,
  resolution: ConflictResolution
): Note => {
  switch (resolution.type) {
    case 'merge':
      // Combine both versions
      const mergedContent = `${localNote.content}<hr/><p><em>Remote changes:</em></p>${remoteNote.content}`;
      return {
        ...localNote,
        content: mergedContent,
        version: Math.max(localNote.version, remoteNote.version) + 1,
        updatedAt: Date.now(),
      };
    case 'theirs':
      return {
        ...remoteNote,
        version: remoteNote.version + 1,
        updatedAt: Date.now(),
      };
    case 'yours':
      return {
        ...localNote,
        version: Math.max(localNote.version, remoteNote.version) + 1,
        updatedAt: Date.now(),
      };
    default:
      return localNote;
  }
};

export const createResolution = (
  type: 'merge' | 'theirs' | 'yours',
  resolvedContent?: string
): ConflictResolution => {
  return {
    type,
    resolvedContent: resolvedContent || '',
  };
};

