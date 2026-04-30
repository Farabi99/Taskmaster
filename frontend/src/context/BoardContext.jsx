import React, { createContext, useReducer, useEffect } from 'react';

const BoardContext = createContext();

const initialState = {
  boards: [],
  columns: [],
  tasks: [],
  loading: true,
  error: null,
  activeBoardId: null,
  searchQuery: '',
};

function boardReducer(state, action) {
  switch (action.type) {
    case 'SET_DATA':
      return { ...state, ...action.payload, loading: false };
    case 'SET_ACTIVE_BOARD':
      return { ...state, activeBoardId: action.payload };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'ADD_BOARD':
      return { ...state, boards: [...state.boards, action.payload] };
    case 'UPDATE_BOARD':
      return {
        ...state,
        boards: state.boards.map(b => b.id === action.payload.id ? action.payload : b)
      };
    case 'DELETE_BOARD':
      const newBoards = state.boards.filter(b => b.id !== action.payload.id);
      return { 
        ...state, 
        boards: newBoards,
        activeBoardId: state.activeBoardId === action.payload.id ? (newBoards[0]?.id || null) : state.activeBoardId 
      };
    case 'ADD_COLUMN':
      return { ...state, columns: [...state.columns, action.payload] };
    case 'ADD_TASK':
      return { ...state, tasks: [...state.tasks, action.payload] };
    case 'UPDATE_TASK':
      return {
        ...state,
        tasks: state.tasks.map(t => t.id === action.payload.id ? action.payload : t)
      };
    case 'UPDATE_TASK_OPTIMISTIC':
      // Optimistic update for drag and drop
      const updatedTasks = state.tasks.map(t => {
        if (t.id === action.payload.id) {
          return { ...t, column_id: action.payload.column_id, position: action.payload.position };
        }
        return t;
      });
      return { ...state, tasks: updatedTasks };
    case 'DELETE_TASK':
      return { ...state, tasks: state.tasks.filter(t => t.id !== action.payload.id) };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    default:
      return state;
  }
}

export function BoardProvider({ children }) {
  const [state, dispatch] = useReducer(boardReducer, initialState);

  // Fetch initial boards
  useEffect(() => {
    fetch('http://localhost:3001/api/boards')
      .then(res => res.json())
      .then(data => {
        dispatch({ type: 'SET_DATA', payload: { boards: data } });
        if (data.length > 0) {
          dispatch({ type: 'SET_ACTIVE_BOARD', payload: data[0].id });
        } else {
          // Auto create a default board if none exist
          createDefaultBoard();
        }
      })
      .catch(err => dispatch({ type: 'SET_ERROR', payload: err.message }));
  }, []);

  const createDefaultBoard = () => {
    fetch('http://localhost:3001/api/boards', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Main Project' })
    })
    .then(r => r.json())
    .then(board => dispatch({ type: 'SET_ACTIVE_BOARD', payload: board.id }))
    .catch(console.error);
  };

  // Fetch columns and tasks when active board changes
  useEffect(() => {
    if (state.activeBoardId) {
      Promise.all([
        fetch(`http://localhost:3001/api/boards/${state.activeBoardId}/columns`).then(r => r.json()),
        fetch(`http://localhost:3001/api/boards/${state.activeBoardId}/tasks`).then(r => r.json())
      ])
      .then(([columns, tasks]) => {
        dispatch({ type: 'SET_DATA', payload: { columns, tasks } });
      })
      .catch(err => console.error("Error fetching board details", err));
    }
  }, [state.activeBoardId]);

  // WebSocket Integration
  useEffect(() => {
    const ws = new WebSocket('ws://localhost:3001');
    
    ws.onmessage = (event) => {
      const { type, payload } = JSON.parse(event.data);
      switch(type) {
        case 'TASK_UPDATED':
          dispatch({ type: 'UPDATE_TASK', payload });
          break;
        case 'TASK_CREATED':
          dispatch({ type: 'ADD_TASK', payload });
          break;
        case 'COLUMN_CREATED':
          dispatch({ type: 'ADD_COLUMN', payload });
          break;
        case 'BOARD_CREATED':
          if (!state.boards.find(b => b.id === payload.id)) {
            dispatch({ type: 'ADD_BOARD', payload });
          }
          break;
        case 'BOARD_UPDATED':
          dispatch({ type: 'UPDATE_BOARD', payload });
          break;
        case 'BOARD_DELETED':
          dispatch({ type: 'DELETE_BOARD', payload });
          break;
        case 'TASK_DELETED':
          dispatch({ type: 'DELETE_TASK', payload });
          break;
        default:
          break;
      }
    };

    return () => ws.close();
  }, [state.boards]);

  // Actions
  const moveTask = async (taskId, newColumnId, newPosition) => {
    // 1. Optimistic Update
    dispatch({ 
      type: 'UPDATE_TASK_OPTIMISTIC', 
      payload: { id: taskId, column_id: newColumnId, position: newPosition }
    });

    // 2. Server Request
    try {
      const res = await fetch(`http://localhost:3001/api/tasks/${taskId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ column_id: newColumnId, position: newPosition })
      });
      if (!res.ok) throw new Error('Failed to update task');
      // On success, the WebSocket will broadcast the update, but we already updated optimistically
    } catch (err) {
      console.error(err);
      // Rollback logic could go here if needed (e.g. fetching tasks again)
      fetch(`http://localhost:3001/api/boards/${state.activeBoardId}/tasks`)
        .then(r => r.json())
        .then(tasks => dispatch({ type: 'SET_DATA', payload: { tasks } }));
    }
  };

  const addTask = async (columnId, title, description) => {
    const position = state.tasks.filter(t => t.column_id === columnId).length;
    await fetch('http://localhost:3001/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ column_id: columnId, title, description, position })
    });
  };

  const addColumn = async (title) => {
    if (!state.activeBoardId) return;
    const position = state.columns.length;
    await fetch('http://localhost:3001/api/columns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ board_id: state.activeBoardId, title, position })
    });
  };

  const updateBoard = async (boardId, title) => {
    await fetch(`http://localhost:3001/api/boards/${boardId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
  };

  const deleteBoard = async (boardId) => {
    await fetch(`http://localhost:3001/api/boards/${boardId}`, {
      method: 'DELETE'
    });
  };

  const value = { 
    state, 
    dispatch,
    actions: { moveTask, addTask, addColumn, updateBoard, deleteBoard }
  };

  return (
    <BoardContext.Provider value={value}>
      {children}
    </BoardContext.Provider>
  );
}

export default BoardContext;
