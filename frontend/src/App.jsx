import React, { useContext, useState, useEffect } from 'react';
import BoardContext from './context/BoardContext';
import Board from './components/Board';
import Modal from './components/Modal';

function App() {
  const { state, dispatch, actions } = useContext(BoardContext);
  const [newBoardTitle, setNewBoardTitle] = useState('');
  const [theme, setTheme] = useState('dark');
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editBoardTitle, setEditBoardTitle] = useState('');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  if (state.loading && state.boards.length === 0) {
    return <div style={{ padding: '20px' }}>Loading...</div>;
  }

  const handleAddBoard = (e) => {
    e.preventDefault();
    if (newBoardTitle.trim()) {
      fetch('http://localhost:3001/api/boards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: newBoardTitle.trim() })
      });
      setNewBoardTitle('');
    }
  };

  const handleEditBoard = () => {
    if (editBoardTitle.trim() && state.activeBoardId) {
      actions.updateBoard(state.activeBoardId, editBoardTitle.trim());
      setIsEditModalOpen(false);
    }
  };

  const handleDeleteBoard = () => {
    if (state.activeBoardId) {
      actions.deleteBoard(state.activeBoardId);
      setIsDeleteModalOpen(false);
    }
  };

  const openEditModal = () => {
    const currentBoard = state.boards.find(b => b.id === state.activeBoardId);
    if (currentBoard) {
      setEditBoardTitle(currentBoard.title);
      setIsEditModalOpen(true);
    }
  };

  return (
    <div className="app-container">
      <header className="header" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <h1>TaskMaster</h1>
          
          {state.boards.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <select 
                value={state.activeBoardId || ''} 
                onChange={e => dispatch({ type: 'SET_ACTIVE_BOARD', payload: Number(e.target.value) })}
                style={{ padding: '8px', borderRadius: '4px', background: 'var(--surface-color)', color: 'var(--text-primary)', border: '1px solid var(--border-color)', fontSize: '1rem' }}
              >
                {state.boards.map(b => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
              <button onClick={openEditModal} className="btn-secondary" title="Rename Board" style={{ padding: '4px' }}>✏️</button>
              <button onClick={() => setIsDeleteModalOpen(true)} className="btn-secondary" style={{ color: 'var(--danger-color)', padding: '4px' }} title="Delete Board">🗑️</button>
            </div>
          )}

          <form onSubmit={handleAddBoard} style={{ display: 'flex', gap: '8px' }}>
            <input 
              type="text" 
              value={newBoardTitle} 
              onChange={e => setNewBoardTitle(e.target.value)} 
              placeholder="New Board" 
              style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-primary)', width: '150px' }}
            />
            <button type="submit" className="btn" style={{ padding: '8px 16px' }}>Add</button>
          </form>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <input 
            type="text" 
            placeholder="Search cards..." 
            value={state.searchQuery}
            onChange={e => dispatch({ type: 'SET_SEARCH_QUERY', payload: e.target.value })}
            style={{ padding: '8px', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-color)', color: 'var(--text-primary)', width: '200px' }}
          />
          <button onClick={toggleTheme} className="btn-secondary" style={{ fontSize: '1.5rem', padding: '8px' }} title="Toggle Theme">
            {theme === 'dark' ? '☀️' : '🌙'}
          </button>
        </div>
      </header>
      
      {state.activeBoardId ? (
        <Board />
      ) : (
        <div style={{ padding: '20px' }}>
          <h2>No Board Selected</h2>
        </div>
      )}

      {/* Delete Board Modal */}
      <Modal 
        isOpen={isDeleteModalOpen} 
        onClose={() => setIsDeleteModalOpen(false)} 
        title="Delete Board"
        actions={
          <>
            <button className="btn-secondary" onClick={() => setIsDeleteModalOpen(false)}>Cancel</button>
            <button className="btn" style={{ backgroundColor: 'var(--danger-color)' }} onClick={handleDeleteBoard}>Confirm Delete</button>
          </>
        }
      >
        <p>Are you sure you want to delete this board? This action cannot be undone and will delete all columns and tasks within it.</p>
      </Modal>

      {/* Edit Board Modal */}
      <Modal 
        isOpen={isEditModalOpen} 
        onClose={() => setIsEditModalOpen(false)} 
        title="Rename Board"
        actions={
          <>
            <button className="btn-secondary" onClick={() => setIsEditModalOpen(false)}>Cancel</button>
            <button className="btn" onClick={handleEditBoard}>Save</button>
          </>
        }
      >
        <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Board Title</label>
        <input 
          type="text" 
          className="input-field" 
          value={editBoardTitle} 
          onChange={e => setEditBoardTitle(e.target.value)} 
          autoFocus
        />
      </Modal>
    </div>
  );
}

export default App;
