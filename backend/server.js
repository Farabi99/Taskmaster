const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const cors = require('cors');
const initializeDb = require('./db-init');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Broadcast helper for WebSocket
function broadcastUpdate(type, payload) {
  const data = JSON.stringify({ type, payload });
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(data);
    }
  });
}

// REST Endpoints
// BOARDS
app.get('/api/boards', async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM boards ORDER BY id ASC');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/boards', async (req, res) => {
  try {
    const { title } = req.body;
    const { rows } = await db.query('INSERT INTO boards (title) VALUES ($1) RETURNING *', [title]);
    const board = rows[0];
    broadcastUpdate('BOARD_CREATED', board);
    res.status(201).json(board);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/boards/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await db.query('DELETE FROM boards WHERE id = $1 RETURNING id', [id]);
    
    if (rows.length === 0) return res.status(404).json({ error: 'Board not found' });
    broadcastUpdate('BOARD_DELETED', { id: rows[0].id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/boards/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { title } = req.body;
    const { rows } = await db.query(
      'UPDATE boards SET title = $1 WHERE id = $2 RETURNING *',
      [title, id]
    );
    
    if (rows.length === 0) return res.status(404).json({ error: 'Board not found' });
    broadcastUpdate('BOARD_UPDATED', rows[0]);
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// COLUMNS
app.get('/api/boards/:boardId/columns', async (req, res) => {
  try {
    const { boardId } = req.params;
    const { rows } = await db.query('SELECT * FROM columns WHERE board_id = $1 ORDER BY position ASC', [boardId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/columns', async (req, res) => {
  try {
    const { board_id, title, position } = req.body;
    const { rows } = await db.query(
      'INSERT INTO columns (board_id, title, position) VALUES ($1, $2, $3) RETURNING *',
      [board_id, title, position]
    );
    const column = rows[0];
    broadcastUpdate('COLUMN_CREATED', column);
    res.status(201).json(column);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/columns/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { position } = req.body;
    const { rows } = await db.query(
      'UPDATE columns SET position = $1 WHERE id = $2 RETURNING *',
      [position, id]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Column not found' });
    const column = rows[0];
    broadcastUpdate('COLUMN_UPDATED', column);
    res.json(column);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TASKS
app.get('/api/boards/:boardId/tasks', async (req, res) => {
  try {
    const { boardId } = req.params;
    // Join to get tasks for a specific board
    const { rows } = await db.query(`
      SELECT tasks.* FROM tasks
      JOIN columns ON tasks.column_id = columns.id
      WHERE columns.board_id = $1
      ORDER BY tasks.position ASC
    `, [boardId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/tasks', async (req, res) => {
  try {
    const { column_id, title = 'Untitled', description = '', position } = req.body;
    const { rows } = await db.query(
      'INSERT INTO tasks (column_id, title, description, position) VALUES ($1, $2, $3, $4) RETURNING *',
      [column_id, title, description, position]
    );
    const task = rows[0];
    broadcastUpdate('TASK_CREATED', task);
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { column_id, title, description, position } = req.body;
    
    const { rows } = await db.query(
      'UPDATE tasks SET column_id = COALESCE($1, column_id), title = COALESCE($2, title), description = COALESCE($3, description), position = COALESCE($4, position) WHERE id = $5 RETURNING *',
      [column_id, title, description, position, id]
    );
    
    if (rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    const task = rows[0];
    broadcastUpdate('TASK_UPDATED', task);
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/tasks/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { rows } = await db.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
    
    if (rows.length === 0) return res.status(404).json({ error: 'Task not found' });
    broadcastUpdate('TASK_DELETED', { id: rows[0].id });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// WebSocket Server Handler
wss.on('connection', (ws) => {
  console.log('Client connected to WebSocket');
  ws.on('close', () => console.log('Client disconnected'));
});

// Initialization & Start
const PORT = process.env.PORT || 3001;

initializeDb()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database, shutting down.', err);
    process.exit(1);
  });
