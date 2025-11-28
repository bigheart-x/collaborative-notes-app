// Tests for NoteCard component

import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import NoteCard from '../NoteCard';
import { Note } from '../../types';

const mockNote: Note = {
  id: '1',
  title: 'Test Note',
  content: '<p>This is a test note content</p>',
  createdAt: Date.now() - 3600000,
  updatedAt: Date.now() - 1800000,
  version: 1,
};

describe('NoteCard', () => {
  it('renders note title and content', () => {
    const onSelect = vi.fn();
    const onDelete = vi.fn();

    render(<NoteCard note={mockNote} onSelect={onSelect} onDelete={onDelete} />);

    expect(screen.getByText('Test Note')).toBeInTheDocument();
    expect(screen.getByText(/This is a test note content/)).toBeInTheDocument();
  });

  it('calls onSelect when card is clicked', () => {
    const onSelect = vi.fn();
    const onDelete = vi.fn();

    render(<NoteCard note={mockNote} onSelect={onSelect} onDelete={onDelete} />);

    const card = screen.getByText('Test Note').closest('.note-card');
    fireEvent.click(card!);

    expect(onSelect).toHaveBeenCalledWith('1');
  });

  it('calls onDelete when delete button is clicked', () => {
    const onSelect = vi.fn();
    const onDelete = vi.fn();

    // Mock window.confirm
    window.confirm = vi.fn(() => true);

    render(<NoteCard note={mockNote} onSelect={onSelect} onDelete={onDelete} />);

    const deleteBtn = screen.getByTitle('Delete note');
    fireEvent.click(deleteBtn);

    expect(window.confirm).toHaveBeenCalled();
    expect(onDelete).toHaveBeenCalledWith('1');
  });

  it('does not call onDelete if confirm is cancelled', () => {
    const onSelect = vi.fn();
    const onDelete = vi.fn();

    window.confirm = vi.fn(() => false);

    render(<NoteCard note={mockNote} onSelect={onSelect} onDelete={onDelete} />);

    const deleteBtn = screen.getByTitle('Delete note');
    fireEvent.click(deleteBtn);

    expect(onDelete).not.toHaveBeenCalled();
  });
});

