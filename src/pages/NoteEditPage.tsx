// Note editing page - handles real-time updates and conflicts

import { useState, useEffect, useCallback, useMemo, useRef, memo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useNotesContext } from '../context/NotesContext';
import { useAuth } from '../context/AuthContext';
import { useRealtimeSimulation } from '../hooks/useRealtimeSimulation';
import RichTextEditor from '../components/RichTextEditor';
import { hasConflict, resolveConflict, createResolution } from '../utils/conflictResolver';
import { loadNotes } from '../utils/storage';
import { loadUsers } from '../utils/userStorage';
import { Note } from '../types';

// Conflict dialog component
const ConflictDialog = memo(({ 
  conflictData, 
  onResolve 
}: { 
  conflictData: { local: Note; remote: Note }; 
  onResolve: (type: 'merge' | 'theirs' | 'yours') => void;
}) => {
  const remoteUserName = useMemo(() => {
    const allUsers = loadUsers();
    const remoteUser = conflictData.remote.lastEditedBy 
      ? allUsers.find(u => u.id === conflictData.remote.lastEditedBy)
      : null;
    return remoteUser ? remoteUser.username : 'Another User';
  }, [conflictData.remote.lastEditedBy]);

  return (
    <div className="conflict-dialog-overlay">
      <div className="conflict-dialog">
        <h3>Conflict Detected</h3>
        <p>
          <strong>{remoteUserName}</strong> edited this note while you were editing. 
          How would you like to resolve this conflict?
        </p>
        <div className="conflict-preview">
          <div className="conflict-version">
            <strong>Your version:</strong>
            <div className="version-preview" dangerouslySetInnerHTML={{ __html: conflictData.local.content }} />
          </div>
          <div className="conflict-version">
            <strong>{remoteUserName}'s version:</strong>
            <div className="version-preview" dangerouslySetInnerHTML={{ __html: conflictData.remote.content }} />
          </div>
        </div>
        <div className="conflict-actions">
          <button onClick={() => onResolve('merge')}>
            Merge Changes
          </button>
          <button onClick={() => onResolve('theirs')}>
            Use {remoteUserName}'s Version
          </button>
          <button onClick={() => onResolve('yours')}>
            Keep My Version
          </button>
        </div>
      </div>
    </div>
  );
});

ConflictDialog.displayName = 'ConflictDialog';

const NoteEditPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getNote, updateNote, deleteNote } = useNotesContext();
  const { user } = useAuth();
  const [localContent, setLocalContent] = useState('');
  const [localTitle, setLocalTitle] = useState('');
  const [showConflictDialog, setShowConflictDialog] = useState(false);
  const [conflictData, setConflictData] = useState<{ local: Note; remote: Note } | null>(null);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const autoSaveTimeoutRef = useRef<number | null>(null);

  // Get note from state, fallback to localStorage if needed
  const currentNote = useMemo(() => {
    if (!id) return undefined;
    const noteFromState = getNote(id);
    if (noteFromState) return noteFromState;
    
    // Fallback for newly created notes
    const allNotes = loadNotes();
    return allNotes.find((note) => note.id === id);
  }, [id, getNote]);

  // Load note content when switching notes
  useEffect(() => {
    if (currentNote) {
      setLocalContent(currentNote.content);
      setLocalTitle(currentNote.title);
    }
  }, [currentNote?.id]);

  // Handle updates from real-time simulation
  const handleRealtimeUpdate = useCallback((updatedNote: Note) => {
    if (!currentNote || updatedNote.id !== currentNote.id) return;

    if (hasConflict(currentNote, updatedNote)) {
      setConflictData({ local: currentNote, remote: updatedNote });
      setShowConflictDialog(true);
    } else {
      setLocalContent(updatedNote.content);
      updateNote(updatedNote.id, updatedNote);
    }
  }, [currentNote, updateNote]);

  // Real-time simulation
  useRealtimeSimulation({
    noteId: id || '',
    currentNote,
    onUpdate: handleRealtimeUpdate,
    enabled: !!currentNote && !!user,
    currentUserId: user?.id,
  });

  const handleSave = useCallback(() => {
    if (!currentNote) return;

    setSaveStatus('saving');

    // Auto-title from content if needed
    let newTitle = localTitle;
    if (!newTitle || newTitle === 'Untitled Note') {
      const div = document.createElement('div');
      div.innerHTML = localContent;
      const text = div.textContent || div.innerText || '';
      newTitle = text.substring(0, 50) || 'Untitled Note';
    }

    updateNote(currentNote.id, {
      content: localContent,
      title: newTitle,
      lastEditedBy: user?.id,
    });

    setSaveStatus('saved');
    setTimeout(() => {
      navigate('/');
    }, 500);
  }, [currentNote, localContent, localTitle, updateNote, navigate, user?.id]);

  // Auto-save with debounce to avoid too many writes
  useEffect(() => {
    if (!currentNote || !localContent) return;

    if (autoSaveTimeoutRef.current !== null) {
      clearTimeout(autoSaveTimeoutRef.current);
    }

    autoSaveTimeoutRef.current = window.setTimeout(() => {
      // Auto-generate title from content if needed
      let newTitle = localTitle;
      if (!newTitle || newTitle === 'Untitled Note') {
        const div = document.createElement('div');
        div.innerHTML = localContent;
        const text = div.textContent || div.innerText || '';
        newTitle = text.substring(0, 50) || 'Untitled Note';
      }

      updateNote(currentNote.id, {
        content: localContent,
        title: newTitle,
      });
      autoSaveTimeoutRef.current = null;
    }, 1000);

    return () => {
      if (autoSaveTimeoutRef.current !== null) {
        clearTimeout(autoSaveTimeoutRef.current);
        autoSaveTimeoutRef.current = null;
      }
    };
  }, [localContent, localTitle, currentNote, updateNote]);

  // Back button - don't save, and delete empty new notes
  const handleBack = useCallback(() => {
    if (!currentNote) {
      navigate('/');
      return;
    }

    // Cancel pending save
    if (autoSaveTimeoutRef.current !== null) {
      clearTimeout(autoSaveTimeoutRef.current);
      autoSaveTimeoutRef.current = null;
    }

    // Check if it's an empty new note
    const getTextContent = (html: string) => {
      const div = document.createElement('div');
      div.innerHTML = html;
      return (div.textContent || div.innerText || '').trim();
    };

    const hasContent = getTextContent(localContent).length > 0;
    const hasCustomTitle = localTitle && localTitle.trim() !== '' && localTitle !== 'Untitled Note';
    const isNewUneditedNote = !hasContent && !hasCustomTitle && 
                               currentNote.content === '<p></p>' && 
                               currentNote.title === 'Untitled Note';

    if (isNewUneditedNote) {
      deleteNote(currentNote.id);
    }

    navigate('/');
  }, [navigate, currentNote, localContent, localTitle, deleteNote]);

  // Handle conflict resolution choice
  const handleConflictResolution = useCallback((type: 'merge' | 'theirs' | 'yours') => {
    if (!conflictData || !currentNote) return;

    const resolution = createResolution(type);
    const resolved = resolveConflict(conflictData.local, conflictData.remote, resolution);
    
    setLocalContent(resolved.content);
    updateNote(currentNote.id, resolved);
    setShowConflictDialog(false);
    setConflictData(null);
  }, [conflictData, currentNote, updateNote]);

  if (!currentNote) {
    return (
      <div className="error-state">
        <p>Note not found</p>
        <button onClick={() => navigate('/')}>Back to Home</button>
      </div>
    );
  }

  return (
    <div className="note-edit-page">
      <header className="edit-header">
        <button className="back-btn" onClick={handleBack}>
          ← Back
        </button>
        <input
          type="text"
          className="title-input"
          value={localTitle}
          onChange={(e) => setLocalTitle(e.target.value)}
          placeholder="Note title..."
        />
        <button
          className="save-btn"
          onClick={handleSave}
          disabled={saveStatus === 'saving'}
        >
          {saveStatus === 'saving' ? 'Saving...' : saveStatus === 'saved' ? '✓ Saved' : 'Save'}
        </button>
      </header>
      <main className="editor-container">
        <RichTextEditor
          content={localContent}
          onChange={setLocalContent}
          placeholder="Start writing your note..."
        />
      </main>

      {/* Conflict resolution dialog */}
      {showConflictDialog && conflictData && (
        <ConflictDialog conflictData={conflictData} onResolve={handleConflictResolution} />
      )}
    </div>
  );
};

export default NoteEditPage;

