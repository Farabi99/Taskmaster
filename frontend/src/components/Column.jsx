import React, { useContext, useState } from 'react';
import BoardContext from '../context/BoardContext';
import Task from './Task';

function Column({ column }) {
  const { state, actions } = useContext(BoardContext);
  const [newTaskContent, setNewTaskContent] = useState('');
  const [isDragOver, setIsDragOver] = useState(false);

  const tasks = state.tasks
    .filter(task => task.column_id === column.id)
    .filter(task => {
       if (!state.searchQuery) return true;
       const query = state.searchQuery.toLowerCase();
       const titleMatch = task.title && task.title.toLowerCase().includes(query);
       const descMatch = task.description && task.description.toLowerCase().includes(query);
       return titleMatch || descMatch;
    })
    .sort((a, b) => a.position - b.position);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (newTaskContent.trim()) {
      actions.addTask(column.id, newTaskContent.trim(), '');
      setNewTaskContent('');
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault(); // Necessary to allow dropping
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    
    const taskIdStr = e.dataTransfer.getData('text/plain');
    if (!taskIdStr) return;
    const taskId = parseInt(taskIdStr, 10);
    
    const newPosition = tasks.length;
    
    const task = state.tasks.find(t => t.id === taskId);
    if (task && task.column_id === column.id && task.position === newPosition) {
      return; 
    }

    actions.moveTask(taskId, column.id, newPosition);
  };

  return (
    <div 
      className={`column ${isDragOver ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div className="column-header">
        {column.title}
        <span className="task-count">
          {tasks.length}
        </span>
      </div>
      
      <div className="task-list">
        {tasks.map(task => (
          <Task key={task.id} task={task} />
        ))}
      </div>
      
      <form className="add-task-form" onSubmit={handleAddTask}>
        <input
          type="text"
          className="input-field"
          value={newTaskContent}
          onChange={(e) => setNewTaskContent(e.target.value)}
          placeholder="+ Add a card"
        />
      </form>
    </div>
  );
}

export default React.memo(Column);
