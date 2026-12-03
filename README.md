# StorePulse — Store Rating Platform (JavaScript)

Full-stack web application built with **Express.js**, **PostgreSQL**, and **React.js** (100% pure JavaScript) allowing users to discover registered stores and submit or update ratings (1–5) with role-based access control.

## Tech Stack

- **Backend**: Express.js 4, JavaScript (ES Modules), Zod validation, JWT authentication, bcryptjs, Helmet, CORS
- **Database**: PostgreSQL (`pg` driver, normalized relational schema with constraints, indexes, and triggers)
- **Frontend**: React 19, Vite, JavaScript (`.js` / `.jsx`), React Router v7, Lucide Icons
- **Testing**: Vitest + Supertest + PGlite (for fast automated SQL integration tests)

## Project Structure

```text
store-rating-platform/
├── backend/
│   ├── src/
│   │   ├── config/env.js           # Environment & PostgreSQL SSL configuration
│   │   ├── db/
│   │   │   ├── schema.sql          # PostgreSQL DDL (ENUMs, tables, constraints, indexes, triggers)
│   │   │   ├── index.js            # pg Pool, connection check, & transaction helpers
│   │   │   ├── init.js             # Schema initialization CLI
│   │   │   └── seed.js             # Idempotent sample data seeder
│   │   ├── middleware/             # Auth (JWT + RBAC), Zod validation, error handler
│   │   ├── validators/schemas.js   # Shared Zod validation schemas
│   │   ├── services/               # Auth, Admin, Store, Owner business logic & SQL
│   │   ├── controllers/            # HTTP request handlers
│   │   ├── routes/                 # Express routers (/api/auth, /api/admin, /api/stores, /api/owner)
│   │   └── tests/api.test.js       # End-to-end API & SQL integration tests
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/client.js           # Fetch wrapper with Bearer auth
│   │   ├── context/AuthContext.jsx # Session state & login/signup/logout
│   │   ├── components/             # AppShell, SortableTable, StarRating, Modal, ChangePasswordModal
│   │   ├── pages/                  # LoginPage, SignupPage, AdminDashboardPage, UserStoresPage, OwnerDashboardPage
│   │   └── utils/validation.js     # Client-side validation matching backend rules
│   ├── .env.example
│   ├── vercel.json                 # SPA rewrite rule for Vercel deployment
│   └── package.json
├── .gitignore
└── package.json
```

## Setup & Running Locally

### 1. Configure PostgreSQL

Create a PostgreSQL database (e.g. `store_rating_db`), copy `backend/.env.example` to `backend/.env`, and update `DATABASE_URL` and `JWT_SECRET`.

### 2. Install Dependencies

```bash
npm run install:all
```

### 3. Initialize Schema & Seed Data

```bash
npm run db:init
npm run db:seed
```

### 4. Start Development Servers

In two terminals:

```bash
npm run dev:backend
npm run dev:frontend
```

- Backend API: `http://localhost:5000`
- Frontend UI: `http://localhost:5173`

## Seeded Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| System Administrator | `admin@storepulse.com` | `Admin@1234` |
| Normal User | `jonathan@example.com` | `User@12345` |
| Store Owner | `eleanor@roastcraft.com` | `Owner@1234` |

## Validation Rules Enforced (Frontend & Backend)

- **Name**: 20 to 60 characters
- **Address**: Up to 400 characters
- **Password**: 8 to 16 characters, including at least one uppercase letter and one special character
- **Email**: Standard email format, case-insensitive uniqueness
- **Rating**: Whole number between 1 and 5

## Running Tests & Production Build

```bash
npm test
npm run build
```
