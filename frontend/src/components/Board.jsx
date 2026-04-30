import React, { useContext, useState } from 'react';
import BoardContext from '../context/BoardContext';
import Column from './Column';

function Board() {
  const { state, actions } = useContext(BoardContext);
  const [newColumnTitle, setNewColumnTitle] = useState('');

  const activeBoard = state.boards.find(b => b.id === state.activeBoardId);
  const columns = state.columns.sort((a, b) => a.position - b.position);

  const handleAddColumn = (e) => {
    e.preventDefault();
    if (newColumnTitle.trim()) {
      actions.addColumn(newColumnTitle.trim());
      setNewColumnTitle('');
    }
  };

  return (
    <div className="kanban-board">
      {columns.map(column => (
        <Column key={column.id} column={column} />
      ))}
      
      <div className="column" style={{ background: 'transparent', border: '1px dashed var(--border-color)' }}>
        <form className="add-column-form" onSubmit={handleAddColumn}>
          <input
            type="text"
            className="input-field"
            value={newColumnTitle}
            onChange={(e) => setNewColumnTitle(e.target.value)}
            placeholder="+ Add another list"
          />
        </form>
      </div>
    </div>
  );
}

export default Board;
