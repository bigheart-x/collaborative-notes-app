// Tests for conflict resolution utilities

import { describe, it, expect } from 'vitest';
import { hasConflict, resolveConflict, createResolution } from '../conflictResolver';
import { Note } from '../../types';

describe('conflictResolver', () => {
  const baseNote: Note = {
    id: '1',
    title: 'Test Note',
    content: '<p>Original content</p>',
    createdAt: 1000,
    updatedAt: 1000,
    version: 1,
  };

  describe('hasConflict', () => {
    it('detects conflicts when versions differ and remote is newer', () => {
      const remoteNote: Note = {
        ...baseNote,
        version: 2,
        updatedAt: 2000,
      };

      expect(hasConflict(baseNote, remoteNote)).toBe(true);
    });

    it('returns false when versions are the same', () => {
      const remoteNote: Note = {
        ...baseNote,
        version: 1,
        updatedAt: 2000,
      };

      expect(hasConflict(baseNote, remoteNote)).toBe(false);
    });

    it('returns false when local is newer', () => {
      const remoteNote: Note = {
        ...baseNote,
        version: 2,
        updatedAt: 500, // Older than local
      };

      expect(hasConflict(baseNote, remoteNote)).toBe(false);
    });
  });

  describe('resolveConflict', () => {
    it('merges content when type is merge', () => {
      const remoteNote: Note = {
        ...baseNote,
        content: '<p>Remote content</p>',
        version: 2,
        updatedAt: 2000,
      };

      const resolution = createResolution('merge');
      const resolved = resolveConflict(baseNote, remoteNote, resolution);

      expect(resolved.content).toContain('Original content');
      expect(resolved.content).toContain('Remote content');
      expect(resolved.version).toBeGreaterThan(baseNote.version);
    });

    it('uses remote version when type is theirs', () => {
      const remoteNote: Note = {
        ...baseNote,
        content: '<p>Remote content</p>',
        version: 2,
        updatedAt: 2000,
      };

      const resolution = createResolution('theirs');
      const resolved = resolveConflict(baseNote, remoteNote, resolution);

      expect(resolved.content).toBe(remoteNote.content);
      expect(resolved.version).toBe(remoteNote.version + 1);
    });

    it('keeps local version when type is yours', () => {
      const remoteNote: Note = {
        ...baseNote,
        content: '<p>Remote content</p>',
        version: 2,
        updatedAt: 2000,
      };

      const resolution = createResolution('yours');
      const resolved = resolveConflict(baseNote, remoteNote, resolution);

      expect(resolved.content).toBe(baseNote.content);
      expect(resolved.version).toBeGreaterThan(remoteNote.version);
    });
  });

  describe('createResolution', () => {
    it('creates resolution object with correct type', () => {
      const resolution = createResolution('merge');
      expect(resolution.type).toBe('merge');
      expect(resolution.resolvedContent).toBe('');
    });
  });
});

