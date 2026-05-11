# Suba Shree - Task Tracker with Priority Levels

Full-stack Task Tracker application built with:
- Frontend: Angular
- Backend: NestJS + TypeORM
- Database: PostgreSQL
- Auth: JWT

This app helps users manage tasks with priority and status tracking:
- Status: `To-do`, `In Progress`, `Done`
- Priority: `High`, `Medium`, `Low`

## Project Folders

- Frontend: `/home/hp/task/task-tracker`
- Backend: `/home/hp/task/task-tracker-backend`

## Implemented Features

### Authentication
- Register user
- Login user
- JWT token generation
- Protected task routes
- Logout (frontend token removal)
- Form validation (required, email format, password min length)

### Dashboard
- Total tasks
- Completed tasks
- Pending tasks
- High-priority tasks

### Task Management
- Create task
- Edit task
- Delete task
- View task details
- Change status
- Change priority
- Search tasks
- Filter by status and priority
- Sort by created date, due date, priority
- Deadline reminder badge
- Empty state UI
- Delete confirmation dialog

## Tech Architecture

### Backend modules
- `auth/`
- `users/`
- `tasks/`
- `common/`
- `config/`

### Frontend structure
- `components/`
- `pages/`
- `services/`
- `guards/`
- `models/`
- `interceptors/`
- `shared/`

## Database Schema

### Table: `users`
- `id` (PK)
- `name`
- `email` (unique)
- `password` (hashed)
- `createdAt`

### Table: `tasks`
- `id` (PK)
- `title`
- `description`
- `priority` (`High | Medium | Low`)
- `status` (`To-do | In Progress | Done`)
- `dueDate`
- `createdAt`
- `updatedAt`
- `userId` (FK -> users.id)

Relationship:
- One user has many tasks

## Backend API Endpoints

### Auth
- `POST /auth/register`
- `POST /auth/login`

### Tasks (JWT required)
- `GET /tasks`
- `GET /tasks/stats`
- `GET /tasks/:id`
- `POST /tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`

## Prerequisites

Install:
- Node.js 20+ (recommended)
- npm 10+
- PostgreSQL 14+

## PostgreSQL Setup

### Option 1: Using psql

1. Login to PostgreSQL:
```bash
psql -U postgres
```

2. Create database:
```sql
CREATE DATABASE task_tracker;
```

3. (Optional) Create dedicated user:
```sql
CREATE USER task_user WITH PASSWORD 'task_password';
GRANT ALL PRIVILEGES ON DATABASE task_tracker TO task_user;
```

4. Exit:
```sql
\q
```

### Option 2: pgAdmin
- Create a new database named `task_tracker`
- Use your PostgreSQL username/password in backend `.env`

## Backend Environment Setup

In backend folder:

```bash
cd /home/hp/task/task-tracker-backend
cp .env.example .env
```

Update `.env` values if needed:

```env
PORT=3000
JWT_SECRET=change_me
JWT_EXPIRES_IN=1d
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=task_tracker
DB_SYNC=true
```

Notes:
- `DB_SYNC=true` auto-creates tables from entities (good for learning/dev).
- For production, use migrations and set `DB_SYNC=false`.

## How to Run the Project

Follow these steps in order.

### 1) Start PostgreSQL

Make sure PostgreSQL service is running on your machine and the `task_tracker` database exists.

Quick check:
```bash
psql -U postgres -d task_tracker -c "\\dt"
```

### 2) Configure backend environment

```bash
cd /home/hp/task/task-tracker-backend
cp .env.example .env
```

Edit `.env` if your DB username/password/port are different.

### 3) Install dependencies

Backend:
```bash
cd /home/hp/task/task-tracker-backend
npm install
```

Frontend:
```bash
cd /home/hp/task/task-tracker
npm install
```

### 4) Run backend (Terminal 1)

```bash
cd /home/hp/task/task-tracker-backend
npm run start:dev
```

Backend URL:
- `http://127.0.0.1:3000`

### 5) Run frontend (Terminal 2)

```bash
cd /home/hp/task/task-tracker
npm start -- --host 127.0.0.1 --port 4200
```

Frontend URL:
- `http://127.0.0.1:4200`

### 6) Use the app

1. Open `http://127.0.0.1:4200/register`
2. Register a new user
3. Login
4. Create and manage tasks
5. Check dashboard metrics

### 7) Stop servers

- Press `Ctrl + C` in each terminal.

## App Routes (Frontend)

- `/login`
- `/register`
- `/dashboard`
- `/tasks`
- `/tasks/create`
- `/tasks/edit/:id`
- `/tasks/:id`

## Quick Test Flow

1. Open `http://127.0.0.1:4200/register`
2. Create account
3. Login
4. Create tasks
5. View dashboard cards and task list filters/sorting

## Build Commands

### Backend
```bash
cd /home/hp/task/task-tracker-backend
npm run build
```

### Frontend
```bash
cd /home/hp/task/task-tracker
npm run build
```

## Common Issues

### 1) Database connection error
- Check PostgreSQL service is running
- Check `.env` credentials (`DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_PORT`)

### 2) `401 Unauthorized` for tasks API
- Login again and ensure JWT token is present in browser localStorage

### 3) CORS issue
- Backend already enables CORS in `src/main.ts`

### 4) Port already in use
- Backend (3000): `lsof -i :3000 -n -P`
- Frontend (4200): `lsof -i :4200 -n -P`
- Stop a process: `kill <PID>`

## Learning Outcomes Demonstrated

- Full-stack app architecture
- REST API integration
- JWT auth flow
- Route guards and interceptors
- CRUD operations
- DB relations with TypeORM
- Reactive forms and validation
- Reusable component-based UI

## Next Improvements (Optional)

- Pagination
- Unit/integration tests
- Migrations for production
- Refresh token flow
- Toast service with queue and auto-dismiss
