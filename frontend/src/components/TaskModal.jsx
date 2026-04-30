import React, { useState, useEffect } from 'react';
import Modal from './Modal';

function TaskModal({ isOpen, onClose, task, onSave }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (task) {
      setTitle(task.title || '');
      setDescription(task.description || '');
    }
  }, [task]);

  const handleSave = () => {
    onSave(task.id, { title, description });
    onClose();
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title="Edit Task"
      actions={
        <>
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn" onClick={handleSave}>Save Changes</button>
        </>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Title</label>
          <input 
            type="text" 
            className="input-field" 
            value={title} 
            onChange={e => setTitle(e.target.value)} 
          />
        </div>
        <div>
          <label style={{ display: 'block', marginBottom: '8px', fontWeight: 'bold' }}>Description</label>
          <textarea 
            className="input-field" 
            style={{ minHeight: '100px', resize: 'vertical' }}
            value={description} 
            onChange={e => setDescription(e.target.value)} 
          />
        </div>
      </div>
    </Modal>
  );
}

export default TaskModal;
