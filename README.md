# Mini Task Manager

A small full-stack task management app with JWT authentication, user-specific CRUD APIs, a React dashboard, filtering, debounced search, pagination, Docker support, and backend/frontend tests.

## Tech Stack

- Frontend: React, Vite, Axios, Context API, Pico CSS, plain CSS
- Backend: Node.js, Express, MongoDB, Mongoose, JWT, bcryptjs
- Tests: Jest, Supertest, mongodb-memory-server, Vitest, Testing Library
- DevOps: Docker Compose with MongoDB, backend, and frontend services

## Features

- Signup and login with hashed passwords
- JWT auth and protected task routes
- Create, read, update, and delete tasks
- User-specific task data
- Filter by status
- Debounced task search
- Server-side pagination
- Loading, empty, and error states
- Pico CSS UI library with custom responsive styling
- Responsive dashboard layout

## Local Setup

Prerequisites: Node.js 18+ and MongoDB running locally, or Docker.

```bash
cd mini-task-manager
npm run install:all
```

Create backend environment file:

```bash
copy backend\.env.example backend\.env
```

Edit `backend/.env` if your MongoDB connection differs.

Start both apps:

```bash
npm run dev
```

No local MongoDB installed? Use the in-memory development server:

```bash
npm run dev:memory
```

This is for local evaluation only; data resets when the backend process stops.

- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:5000/api`

## Docker Setup

```bash
docker compose up --build
```

The app will be available at `http://localhost:5173`.

## Tests

```bash
npm test
```

Run one side only if needed:

```bash
npm run test:backend
npm run test:frontend
```

The backend tests use an in-memory MongoDB instance and cover auth plus protected task CRUD behavior. The frontend tests cover task list and task form component behavior.

## API Overview

Auth:

- `POST /api/auth/signup`
- `POST /api/auth/login`
- `GET /api/auth/me`

Tasks:

- `POST /api/tasks`
- `GET /api/tasks?status=pending&search=demo&page=1&limit=8`
- `PATCH /api/tasks/:id`
- `DELETE /api/tasks/:id`

Protected routes require:

```http
Authorization: Bearer <token>
```

## Submission Notes

- The repository contains both `frontend` and `backend` in one full-stack project.
- No live demo URL is included because deployment hosting depends on the target platform/account. Docker Compose is provided for local review.

## Tradeoffs

- The frontend uses React Context and hooks instead of Redux because app state is small and scoped to auth/task flows.
- Validation is implemented directly in controllers and Mongoose models to keep dependencies light.
- JWT is stored in `localStorage` for simplicity. For production, an httpOnly secure cookie setup would reduce token exposure risk.
- Pagination is server-side, while search is debounced client-side before hitting the API.