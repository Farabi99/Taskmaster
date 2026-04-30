import React, { useContext, useState } from 'react';
import BoardContext from '../context/BoardContext';
import TaskModal from './TaskModal';

function Task({ task }) {
  const { dispatch } = useContext(BoardContext);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleDragStart = (e) => {
    e.dataTransfer.setData('text/plain', task.id.toString());
    e.dataTransfer.effectAllowed = 'move';
    
    setTimeout(() => {
      e.target.classList.add('dragging');
    }, 0);
  };

  const handleDragEnd = (e) => {
    e.target.classList.remove('dragging');
  };

  const handleDelete = (e) => {
    e.stopPropagation();
    fetch(`http://localhost:3001/api/tasks/${task.id}`, {
      method: 'DELETE'
    }).then(res => {
      if (!res.ok) console.error("Failed to delete");
    });
  };

  const handleSaveTask = (taskId, updatedData) => {
    fetch(`http://localhost:3001/api/tasks/${taskId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedData)
    });
  };

  return (
    <>
      <div 
        className="task-item"
        draggable="true"
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onClick={() => setIsModalOpen(true)}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
          <div style={{ wordBreak: 'break-word', flex: 1 }}>
            <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{task.title || 'Untitled'}</div>
            {task.description && (
              <div style={{ fontSize: '0.9em', color: 'var(--text-secondary)' }}>
                {task.description.length > 50 ? task.description.substring(0, 50) + '...' : task.description}
              </div>
            )}
          </div>
          <button 
            className="btn-secondary" 
            onClick={handleDelete}
            style={{ padding: '0 4px', fontSize: '1.2rem', color: 'var(--danger-color)', lineHeight: 1 }}
            title="Delete task"
          >
            &times;
          </button>
        </div>
      </div>
      
      {isModalOpen && (
        <TaskModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          task={task} 
          onSave={handleSaveTask}
        />
      )}
    </>
  );
}

export default React.memo(Task);
