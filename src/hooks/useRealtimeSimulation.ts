// Simulates real-time edits from other users
// Would use WebSockets in production

import { useEffect, useRef, useCallback } from 'react';
import { Note } from '../types';
import { hasConflict, resolveConflict, createResolution } from '../utils/conflictResolver';
import { loadUsers } from '../utils/userStorage';

interface RealtimeSimulationOptions {
  noteId: string;
  currentNote: Note | undefined;
  onUpdate: (updatedNote: Note) => void;
  enabled?: boolean;
  currentUserId?: string;
}

export const useRealtimeSimulation = ({
  noteId,
  currentNote,
  onUpdate,
  enabled = true,
  currentUserId,
}: RealtimeSimulationOptions) => {
  const intervalRef = useRef<number | null>(null);
  const lastVersionRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled || !currentNote) return;

    const simulateEdit = () => {
      if (!currentNote) return;

      // Don't simulate if user just edited
      const timeSinceUpdate = Date.now() - currentNote.updatedAt;
      if (timeSinceUpdate < 3000) return;

      // Pick a random other user
      const allUsers = loadUsers();
      const otherUsers = allUsers.filter(u => u.id !== currentUserId);
      
      let editorName = 'Another User';
      let editorId = 'simulated_user';
      
      if (otherUsers.length > 0) {
        const randomUser = otherUsers[Math.floor(Math.random() * otherUsers.length)];
        editorName = randomUser.username;
        editorId = randomUser.id;
      }

      const timestamp = new Date().toLocaleTimeString();
      
      const simulatedNote: Note = {
        ...currentNote,
        content: currentNote.content + `<p><em>[${editorName} edited this note at ${timestamp}]</em></p>`,
        version: currentNote.version + 1,
        updatedAt: Date.now(),
        lastEditedBy: editorId,
      };

      if (hasConflict(currentNote, simulatedNote)) {
        // Auto-merge for now
        const resolution = createResolution('merge');
        const resolved = resolveConflict(currentNote, simulatedNote, resolution);
        onUpdate(resolved);
      } else {
        onUpdate(simulatedNote);
      }

      lastVersionRef.current = simulatedNote.version;
    };

    // Random delay between 8-15 seconds
    const delay = 8000 + Math.random() * 7000;
    intervalRef.current = window.setInterval(simulateEdit, delay);

    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, currentNote, noteId, onUpdate, currentUserId]);

  const triggerSimulation = useCallback(() => {
    if (!currentNote) return;
    const simulatedNote: Note = {
      ...currentNote,
      content: currentNote.content + '<p><em>[Manual simulation]</em></p>',
      version: currentNote.version + 1,
      updatedAt: Date.now(),
    };
    onUpdate(simulatedNote);
  }, [currentNote, onUpdate]);

  return { triggerSimulation };
};

