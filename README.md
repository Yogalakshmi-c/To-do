# To-Do

A full-stack task management app: a React dashboard backed by a FastAPI REST API and a SQLite database.

## Features

- **Dashboard** – total / completed / pending / overdue counts, completion progress bar, recent tasks
- **Task management** – create, view, edit, delete, complete and reopen tasks
- **Properties** – title (required), description, priority (low/medium/high), status (pending/completed), due date, created/updated timestamps
- **Search & filters** – search by title, filter by status and priority, sort by creation date, pagination (state is kept in the URL)
- **UX** – loading, empty and error states, toast feedback, delete confirmation, client-side form validation, responsive layout with mobile navigation

## Screenshots

_Screenshots have not been captured yet._

| Dashboard | Tasks | Task form |
| --- | --- | --- |
| _placeholder_ | _placeholder_ | _placeholder_ |

## Technology stack

| Layer | Tech |
| --- | --- |
| Frontend | React 19, Vite, TypeScript, Tailwind CSS 4, Axios, React Router |
| Backend | Python 3.11+, FastAPI, SQLAlchemy 2.0, Pydantic v2, SQLite, Uvicorn |
| Tests | Pytest (backend), Vitest + Testing Library (frontend) |

## Architecture

```
React SPA (Vite, :5173)  --Axios (VITE_API_BASE_URL)-->  FastAPI (:8000)  -->  SQLite (todo.db)
```

Backend layers: **routes** (HTTP) → **services** (business logic/queries) → **models** (SQLAlchemy) with **schemas** (Pydantic) at the boundary. The DB session is a request-scoped FastAPI dependency. Frontend: **pages** compose **components**; all HTTP goes through `services/` (a single Axios instance); `hooks/` hold data-loading, debounce and toast logic.

## Folder structure

```
to-do/
├── backend/
│   ├── app/
│   │   ├── api/routes/tasks.py     # endpoints
│   │   ├── core/config.py          # settings (env-driven)
│   │   ├── db/session.py           # engine, session, Base
│   │   ├── models/task.py
│   │   ├── schemas/task.py
│   │   ├── services/task_service.py
│   │   └── main.py
│   ├── tests/                      # pytest (isolated in-memory DB)
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/{components,pages,layouts,services,hooks,types,utils}
│   ├── public/
│   ├── package.json
│   └── .env.example
├── README.md
└── .gitignore
```

## Prerequisites

- Python 3.11+ (developed on 3.12)
- Node.js 20+ and npm

## Setup (Windows PowerShell)

Run the backend and frontend in **two separate terminals**.

### Backend – http://localhost:8000

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
uvicorn app.main:app --reload --port 8000
```

If script execution is blocked: `Set-ExecutionPolicy -Scope Process Bypass`.
The SQLite file `backend/todo.db` and its tables are created automatically on first start.

### Frontend – http://localhost:5173

```powershell
cd frontend
npm install
Copy-Item .env.example .env
npm run dev
```

## Environment variables

| File | Variable | Default | Purpose |
| --- | --- | --- | --- |
| `backend/.env` | `DATABASE_URL` | `sqlite:///./todo.db` | Database connection string |
| `backend/.env` | `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Comma-separated allowed frontend origins |
| `frontend/.env` | `VITE_API_BASE_URL` | `http://localhost:8000/api/v1` | Backend API base URL |

## API documentation

Interactive docs: **http://localhost:8000/docs** (ReDoc: `/redoc`). Health check: `GET /health`.

Base path: `/api/v1`

| Method | Path | Description | Success |
| --- | --- | --- | --- |
| POST | `/tasks` | Create a task | 201 |
| GET | `/tasks` | List tasks | 200 |
| GET | `/tasks/stats` | Counts: total, completed, pending, overdue | 200 |
| GET | `/tasks/{id}` | Get one task | 200 |
| PUT | `/tasks/{id}` | Replace editable fields | 200 |
| DELETE | `/tasks/{id}` | Delete | 204 |
| PATCH | `/tasks/{id}/complete` | Mark completed | 200 |
| PATCH | `/tasks/{id}/pending` | Reopen | 200 |

**List query params:** `status` (`pending`\|`completed`), `priority` (`low`\|`medium`\|`high`), `search` (title substring, case-insensitive), `sort_by` (`created_at`\|`updated_at`\|`due_date`\|`title`), `order` (`asc`\|`desc`, default `desc`), `skip` (≥0, default 0), `limit` (1–100, default 10).
Response: `{ "items": [...], "total": n, "skip": n, "limit": n }`.

**Task body (POST/PUT):** `{ "title": "string (1–200)", "description": "string|null (≤2000)", "priority": "medium", "due_date": "YYYY-MM-DD|null" }`.

**Errors:** `404 {"detail": "Task 9 not found"}`; `422` with FastAPI's validation `detail` list for invalid input. Timestamps are returned as UTC ISO-8601.

## Testing

```powershell
# Backend (uses an in-memory SQLite DB, never todo.db)
cd backend
.\.venv\Scripts\python -m pytest

# Frontend
cd frontend
npm test
npm run typecheck
npm run build
```
