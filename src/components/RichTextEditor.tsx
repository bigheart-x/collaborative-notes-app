// Rich text editor with formatting toolbar
// Using contentEditable for now - could upgrade to Draft.js later if needed

import React, { useRef, useEffect, useCallback, memo } from 'react';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  placeholder?: string;
}

/**
 * Rich text editor with formatting toolbar
 * Supports bold, italic, underline, and lists
 */
const RichTextEditor = memo(({ content, onChange, placeholder = 'Start typing...' }: RichTextEditorProps) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const isInternalUpdate = useRef(false);

  // Sync content when prop changes (real-time updates)
  // Need the flag to avoid overwriting user input
  useEffect(() => {
    if (editorRef.current && !isInternalUpdate.current) {
      editorRef.current.innerHTML = content || '<p></p>';
    }
    isInternalUpdate.current = false;
  }, [content]);

  const handleInput = useCallback(() => {
    if (editorRef.current) {
      isInternalUpdate.current = true;
      const newContent = editorRef.current.innerHTML;
      onChange(newContent);
    }
  }, [onChange]);

  // Formatting buttons - using execCommand (deprecated but works fine for this)
  const execCommand = useCallback((command: string, value?: string) => {
    document.execCommand(command, false, value);
    editorRef.current?.focus();
    handleInput();
  }, [handleInput]);

  // Toolbar button component
  const ToolbarButton = memo(({ 
    onClick, 
    children, 
    title 
  }: { 
    onClick: () => void; 
    children: React.ReactNode; 
    title: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="toolbar-btn"
      onMouseDown={(e) => e.preventDefault()} // Prevent losing focus
    >
      {children}
    </button>
  ));

  ToolbarButton.displayName = 'ToolbarButton';

  return (
    <div className="rich-text-editor">
      <div className="toolbar">
        <ToolbarButton onClick={() => execCommand('bold')} title="Bold (Ctrl+B)">
          <strong>B</strong>
        </ToolbarButton>
        <ToolbarButton onClick={() => execCommand('italic')} title="Italic (Ctrl+I)">
          <em>I</em>
        </ToolbarButton>
        <ToolbarButton onClick={() => execCommand('underline')} title="Underline (Ctrl+U)">
          <u>U</u>
        </ToolbarButton>
        <div className="toolbar-separator" />
        <ToolbarButton onClick={() => execCommand('insertUnorderedList')} title="Bullet List">
          • List
        </ToolbarButton>
        <ToolbarButton onClick={() => execCommand('insertOrderedList')} title="Numbered List">
          1. List
        </ToolbarButton>
      </div>
      <div
        ref={editorRef}
        contentEditable
        className="editor-content"
        onInput={handleInput}
        data-placeholder={placeholder}
        suppressContentEditableWarning
      />
    </div>
  );
});

RichTextEditor.displayName = 'RichTextEditor';

export default RichTextEditor;

