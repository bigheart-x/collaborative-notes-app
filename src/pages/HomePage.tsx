// Home page - shows all notes

import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotesContext } from '../context/NotesContext';
import { useAuth } from '../context/AuthContext';
import NoteList from '../components/NoteList';

const HomePage = () => {
  const navigate = useNavigate();
  const { notes, createNote, deleteNote, loading } = useNotesContext();
  const { user, logout } = useAuth();

  const handleCreateNote = useCallback(() => {
    const newId = createNote();
    navigate(`/note/${newId}`);
  }, [createNote, navigate]);

  const handleSelectNote = useCallback((id: string) => {
    navigate(`/note/${id}`);
  }, [navigate]);

  const handleDeleteNote = useCallback((id: string) => {
    deleteNote(id);
  }, [deleteNote]);

  if (loading) {
    return <div className="loading">Loading notes...</div>;
  }

  return (
    <div className="home-page">
      <header className="app-header">
        <div className="header-left">
          <h1>Collaborative Notes</h1>
          {user && (
            <div className="user-info">
              <span className="username">👤 {user.username}</span>
              <button className="logout-btn" onClick={logout} title="Logout">
                Logout
              </button>
            </div>
          )}
        </div>
        <button className="create-btn" onClick={handleCreateNote}>
          + New Note
        </button>
      </header>
      <main className="main-content">
        <NoteList
          notes={notes}
          onSelectNote={handleSelectNote}
          onDeleteNote={handleDeleteNote}
        />
      </main>
    </div>
  );
};

export default HomePage;

