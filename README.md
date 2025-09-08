# Student Management System (Frontend)

A React (Vite) frontend for a Student Management System with authentication, RBAC, students CRUD, image upload, Excel import/export, analytics dashboard, and audit logging.

## GitHub Repository

Add your repository URL after pushing:

- https://github.com/<your-username>/<your-repo>

## Tech Stack

- React (Hooks) + Vite
- Redux Toolkit for auth state, TanStack React Query for data fetching
- Material UI (MUI) + MUI X Data Grid/Charts
- Backend: Node.js/Express + Sequelize (MySQL/Postgres) + JWT

## Setup Instructions

Backend (from project root):

1) Create `.env` in `backend/` (or set env vars):

```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_NAME=student_management
DB_USER=root
DB_PASSWORD=your_password
DB_DIALECT=mysql
JWT_SECRET=mysecretkey123
JWT_EXPIRE=12h
PORT=4000
CORS_ORIGIN=http://localhost:5173
```

2) Install & run backend:

```
cd ../backend
npm install
npm start
```

Frontend (this folder):

1) Create `.env` in `frontend/`:

```
VITE_API_URL=http://localhost:4000/api
```

2) Install & run frontend:

```
npm install
npm run dev
```

Open the app at the URL shown by Vite (default: http://localhost:5173).

## Login Credentials

- Admin: `admin@example.com` / `Admin@123` (auto-seeded)
- Teacher: `teacher@example.com` / `Teacher@123`
  - If not present, register a teacher via the Register page with that email/password.

## Implemented Features

- JWT Authentication + RBAC (Admin, Teacher)
- Students CRUD (Admin only): add, edit, delete, view
- Image upload for student profile (multipart), served from `/uploads`
- Search (by first/last name), class filter (I–XII), server-side pagination
- Export all students to `.xlsx`
- Import students from `.xlsx` with validation & duplicate checks
- Dashboard analytics: total students, per-class bar chart, gender ratio pie chart
- Audit logs of student add/update/delete (user, action, timestamp, changes)

## Notes

- Update `CORS_ORIGIN` if your frontend host/port differs.
- To use Postgres, set `DB_DIALECT=postgres` and ensure `pg`/`pg-hstore` are installed.
