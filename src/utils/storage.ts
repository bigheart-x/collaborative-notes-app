// localStorage utilities for notes
// Simulates a backend for this demo

import { Note } from '../types';

const STORAGE_KEY = 'collaborative_notes';

// Load notes from localStorage, or return sample data if empty
export const loadNotes = (): Note[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      // Add some sample notes to start with
      const sampleNotes: Note[] = [
        {
          id: '1',
          title: 'Welcome Note',
          content: '<p>Welcome to the Collaborative Notes App! This is your first note.</p>',
          createdAt: Date.now() - 86400000, // 1 day ago
          updatedAt: Date.now() - 86400000,
          version: 1,
        },
        {
          id: '2',
          title: 'Meeting Notes',
          content: '<p>Here are some <strong>important</strong> meeting notes:</p><ul><li>Discuss project timeline</li><li>Review budget</li></ul>',
          createdAt: Date.now() - 43200000, // 12 hours ago
          updatedAt: Date.now() - 3600000, // 1 hour ago
          version: 2,
        },
        {
          id: '3',
          title: 'Ideas',
          content: '<p>Some <em>creative</em> ideas to explore:</p><ol><li>Feature A</li><li>Feature B</li></ol>',
          createdAt: Date.now() - 7200000, // 2 hours ago
          updatedAt: Date.now() - 7200000,
          version: 1,
        },
      ];
      saveNotes(sampleNotes);
      return sampleNotes;
    }
    return JSON.parse(stored);
  } catch (error) {
    console.error('Error loading notes:', error);
    return [];
  }
};

export const saveNotes = (notes: Note[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  } catch (error) {
    console.error('Error saving notes:', error);
  }
};

// Generate unique ID for notes
export const generateId = (): string => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Format timestamp to relative time (e.g., "2 hours ago")
export const formatDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const now = new Date();
  const diff = now.getTime() - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
  if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  return 'Just now';
};

