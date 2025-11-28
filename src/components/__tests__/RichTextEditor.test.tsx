// Tests for RichTextEditor component
// Verifies editor functionality and formatting capabilities

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import RichTextEditor from '../RichTextEditor';

describe('RichTextEditor', () => {
  const mockOnChange = vi.fn();

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  it('renders with initial content', () => {
    render(<RichTextEditor content="<p>Test content</p>" onChange={mockOnChange} />);
    
    const editor = screen.getByText('Test content');
    expect(editor).toBeInTheDocument();
  });

  it('renders with placeholder when content is empty', () => {
    const { container } = render(<RichTextEditor content="" onChange={mockOnChange} placeholder="Start typing..." />);
    
    const editor = container.querySelector('.editor-content');
    expect(editor).toBeInTheDocument();
    expect(editor).toHaveAttribute('data-placeholder', 'Start typing...');
  });

  it('calls onChange when content is edited', () => {
    render(<RichTextEditor content="<p>Initial</p>" onChange={mockOnChange} />);
    
    const editor = screen.getByText('Initial');
    
    // Simulate typing
    editor.textContent = 'Updated content';
    fireEvent.input(editor);

    expect(mockOnChange).toHaveBeenCalled();
  });

  it('renders formatting toolbar buttons', () => {
    render(<RichTextEditor content="<p>Test</p>" onChange={mockOnChange} />);
    
    expect(screen.getByTitle('Bold (Ctrl+B)')).toBeInTheDocument();
    expect(screen.getByTitle('Italic (Ctrl+I)')).toBeInTheDocument();
    expect(screen.getByTitle('Underline (Ctrl+U)')).toBeInTheDocument();
    expect(screen.getByTitle('Bullet List')).toBeInTheDocument();
    expect(screen.getByTitle('Numbered List')).toBeInTheDocument();
  });

  it('updates content when prop changes', () => {
    const { rerender } = render(
      <RichTextEditor content="<p>Initial</p>" onChange={mockOnChange} />
    );
    
    expect(screen.getByText('Initial')).toBeInTheDocument();

    rerender(<RichTextEditor content="<p>Updated</p>" onChange={mockOnChange} />);
    
    expect(screen.getByText('Updated')).toBeInTheDocument();
  });
});

