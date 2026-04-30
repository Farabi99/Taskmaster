# TaskMaster

A Kanban-style task management board with a lightweight PostgreSQL backend.

## Architecture

- **Frontend**: React (Vite) utilizing custom Hooks and the Context API + `useReducer` for complex state management instead of Redux. It features native HTML5 Drag and Drop (without external libraries) for high performance and optimistic UI updates for excellent UX.
- **Backend**: Node.js + Express.js. A minimal API with a pure PostgreSQL integration (using `pg` to write raw SQL).
- **Real-time**: WebSocket integration automatically syncs task movements and creations across multiple clients.

## Prerequisites

- Node.js (v18+)
- PostgreSQL running locally with the following credentials (or configured via `.env` in the backend):
  - User: `postgres`
  - Password: `postgres`
  - Port: `5432`

## Getting Started

1. **Install Dependencies**:
   From the root folder (`taskmaster`), run:
   ```bash
   npm run install:all
   ```

2. **Start the Application**:
   From the root folder, run:
   ```bash
   npm run dev
   ```
   *Note: The backend server automatically checks for the `taskmaster` database and creates the necessary tables on startup.*

3. **Access**:
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001
