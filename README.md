# Legixo — Case Intake & Hearing Readiness Module

A full-stack mini module for legal operations enabling case intake management, hearing task tracking, and readiness dashboard.

## Tech Stack

| Layer      | Technology                              |
|------------|-----------------------------------------|
| Frontend   | React + TypeScript + Vite               |
| Backend    | Node.js + Express + TypeScript          |
| Database   | MongoDB + Mongoose                      |
| API        | REST (primary) + GraphQL (bonus)        |
| GraphQL    | Apollo Server (backend) + Apollo Client |

## Architecture & Folder Structure

```
asmit-project/
├── client/                  # React frontend
│   └── src/
│       ├── components/      # Reusable UI components (Layout, CaseFormModal, TaskFormModal)
│       ├── context/         # React context (ToastContext)
│       ├── graphql/         # GraphQL queries and mutations
│       ├── pages/           # Page components (Dashboard, CaseList, CaseDetail)
│       ├── services/        # API service layer + Apollo Client setup
│       └── types/           # Shared TypeScript interfaces
├── server/                  # Express backend
│   └── src/
│       ├── config/          # App config and DB connection
│       ├── controllers/     # Route handlers (case, task, dashboard)
│       ├── graphql/         # GraphQL type defs and resolvers
│       ├── middleware/       # Role middleware + error handler
│       ├── models/          # Mongoose schemas (Case, Task)
│       └── routes/          # Express route definitions
```

## Local Setup

### Prerequisites
- **Node.js** ≥ 18
- **MongoDB** running locally on `mongodb://localhost:27017`

### Environment Variables

Create a `.env` file in `server/` (see `.env.example`):

| Variable      | Description               | Default                              |
|---------------|---------------------------|--------------------------------------|
| `PORT`        | Server port               | `5000`                               |
| `MONGODB_URI` | MongoDB connection string | `mongodb://localhost:27017/legixo`    |

### Install & Run

```bash
# Backend
cd server
npm install
npm run dev        # Starts on http://localhost:8000

# Frontend (separate terminal)
cd client
npm install
npm run dev        # Starts on http://localhost:5173
```

## Features Implemented

### Base Features
- **Case Intake CRUD** — Create, read, update, delete cases with full validation
- **Hearing Task Tracker** — Tasks linked to cases; create, edit, delete, toggle status
- **Dashboard Summary** — Total cases, upcoming hearings (7 days), pending & completed tasks
- **Search & Filter** — Case-insensitive search by title/client; filter by stage and date range
- **Validation & Error Handling** — Frontend + backend validation; 400/404/500 status codes; toast notifications

### Bonus Features
- **GraphQL** — Dashboard summary via GraphQL query; task status toggle via GraphQL mutation (both used in UI)
- **Role Handling** — Admin/Intern role switcher in sidebar; delete restricted to Admin role (via `X-User-Role` header)
- **UX Polish** — Dark theme with glassmorphism, responsive design, loading spinners, empty states, confirmation dialogs, micro-animations

## REST API Endpoints

| Method   | Endpoint               | Description                     |
|----------|------------------------|---------------------------------|
| POST     | `/cases`               | Create a case                   |
| GET      | `/cases`               | List cases (search/filter)      |
| GET      | `/cases/:id`           | Get case by ID                  |
| PUT      | `/cases/:id`           | Update case                     |
| DELETE   | `/cases/:id`           | Delete case (Admin only)        |
| POST     | `/cases/:id/tasks`     | Create task for a case          |
| GET      | `/cases/:id/tasks`     | List tasks for a case           |
| PUT      | `/tasks/:id`           | Update task                     |
| DELETE   | `/tasks/:id`           | Delete task                     |
| PATCH    | `/tasks/:id/status`    | Toggle task status              |
| GET      | `/dashboard/summary`   | Get dashboard metrics           |

## GraphQL API

Endpoint: `/graphql`

- **Query**: `dashboardSummary` — returns total cases, upcoming hearings, pending/completed tasks
- **Mutation**: `updateTaskStatus(taskId, status)` — updates a task's status (Pending/Completed)

## Assumptions & Known Limitations

- No authentication system — role is simulated via `X-User-Role` header and a UI toggle
- Deleting a case cascade-deletes all associated tasks
- Search uses regex-based matching (not full-text search)
- Notes field is capped at 1000 characters
- Single-user context — no multi-tenancy

## AI-Assisted Development Log

- **AI-generated**: Initial boilerplate, models, controllers, routes, GraphQL schema, React components, CSS design system
- **Manually reviewed & corrected**: TypeScript type mismatches between `@types/express` v5 and Apollo Server (downgraded to v4 types), `req.params.id` type casting for newer Express types
- **Bug found**: Apollo Server's `expressMiddleware` context function had type conflicts with Express v5 type definitions — resolved by using compatible `@types/express@4`
