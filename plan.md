# TaskMaster Pro - Implementation Plan

## Project Overview
TaskMaster Pro is a full-stack Kanban-style task management board designed to showcase production-ready, advanced React frontend skills combined with a simple but realistic PostgreSQL backend.

## Architecture

### Frontend (React)
- **Focus**: Complex state management, rich interactions, and high performance.
- **State Management**: Native `Context API` and `useReducer` (no Redux).
- **Interactions**: Native HTML5 Drag and Drop for lists and tasks (no third-party DnD libraries).
- **Custom Hooks**: Implementation of `useDragAndDrop`, `useFetch`, and `useWebSocket`.
- **Styling**: Vanilla CSS with CSS Variables for theming (Light/Dark mode) and responsive design.

### Backend (Node.js + PostgreSQL)
- **Server**: Minimal Express.js server.
- **Database**: PostgreSQL accessed via the `pg` driver (raw SQL queries, no ORM).
- **Real-time**: WebSocket (`ws`) integration to sync board state across multiple clients.

## Implementation Steps

1. **Setup & Initialization**:
   - Initialize PostgreSQL database and tables (`boards`, `columns`, `tasks`).
   - Setup Node.js backend and React frontend (Vite).
2. **Backend Development**:
   - Create RESTful endpoints for CRUD operations.
   - Integrate WebSockets for real-time broadcasting.
3. **Frontend Core**:
   - Build layout and CSS architecture.
   - Implement Global State using Context API and Reducers.
4. **Drag and Drop Engine**:
   - Build custom DnD logic using HTML5 native events.
   - Implement optimistic UI updates.
5. **Integration & Polish**:
   - Connect frontend to backend endpoints.
   - Implement loading states, error boundaries, and accessibility (a11y) improvements.
