// Tests for storage utilities

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { loadNotes, saveNotes, generateId, formatDate } from '../storage';
import { Note } from '../../types';

// Mock localStorage
const localStorageMock = (() => {
  let store: Record<string, string> = {};

  return {
    getItem: (key: string) => store[key] || null,
    setItem: (key: string, value: string) => {
      store[key] = value.toString();
    },
    removeItem: (key: string) => {
      delete store[key];
    },
    clear: () => {
      store = {};
    },
  };
})();

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});

describe('storage utilities', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('generateId', () => {
    it('generates unique IDs', () => {
      const id1 = generateId();
      const id2 = generateId();
      expect(id1).not.toBe(id2);
    });

    it('generates string IDs', () => {
      const id = generateId();
      expect(typeof id).toBe('string');
      expect(id.length).toBeGreaterThan(0);
    });
  });

  describe('formatDate', () => {
    it('formats recent dates correctly', () => {
      const now = Date.now();
      expect(formatDate(now)).toBe('Just now');

      const oneMinuteAgo = now - 60000;
      expect(formatDate(oneMinuteAgo)).toContain('minute');

      const oneHourAgo = now - 3600000;
      expect(formatDate(oneHourAgo)).toContain('hour');
    });

    it('formats older dates correctly', () => {
      const oneDayAgo = Date.now() - 86400000;
      expect(formatDate(oneDayAgo)).toContain('day');
    });
  });

  describe('saveNotes and loadNotes', () => {
    it('saves and loads notes correctly', () => {
      const notes: Note[] = [
        {
          id: '1',
          title: 'Test',
          content: '<p>Content</p>',
          createdAt: Date.now(),
          updatedAt: Date.now(),
          version: 1,
        },
      ];

      saveNotes(notes);
      const loaded = loadNotes();

      expect(loaded).toHaveLength(notes.length);
      expect(loaded[0].id).toBe(notes[0].id);
      expect(loaded[0].title).toBe(notes[0].title);
    });

    it('returns sample notes if localStorage is empty', () => {
      const notes = loadNotes();
      expect(notes.length).toBeGreaterThan(0);
      expect(notes[0]).toHaveProperty('id');
      expect(notes[0]).toHaveProperty('title');
    });
  });
});

