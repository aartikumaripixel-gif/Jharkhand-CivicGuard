# Jharkhand CivicGuard

**Smart Governance. Safer Infrastructure.**

Jharkhand CivicGuard is a citizen complaint reporting and tracking application for civic infrastructure issues. Citizens can submit a report, receive an AI-assisted assessment, follow recorded status updates, and rate a resolved complaint. Authorized administrators can manage reports and review citizen feedback. The application is an independent reporting tool: it does not represent a government department and does not claim to forward complaints to an official government system.

## Problem statement

Residents may lack a convenient way to document local infrastructure issues and follow their reported status. Administrators also need a consistent view of incoming reports and resident feedback.

## Proposed solution

A React citizen portal and protected administration dashboard backed by an Express API and MongoDB. Gemini provides an advisory categorization and risk assessment; humans remain responsible for decisions and response.

## Features

- Citizen registration/login using bcrypt-hashed passwords and JWT authentication.
- Complaint submission, AI-assisted analysis, complaint history and private ID-based tracking.
- Status notifications with read state and direct navigation to complaint tracking.
- One feedback entry (1–5 rating and optional comment) per resolved complaint.
- Admin complaint management, status updates, analytics and feedback dashboard (average, count, rating distribution, search and rating filter).
- Role-protected administration endpoints, input validation and owner-scoped citizen reads.
- Responsive forest-green, off-white and gold interface.

## Technology stack

- Frontend: React 19, Vite 6, CSS/Tailwind utilities.
- Backend: Node.js (ES modules), Express 4, Mongoose.
- Authentication: JWT and bcryptjs.
- AI: Google Gemini via `@google/genai`.
- Database: MongoDB (Atlas supported).

## Architecture

```text
Browser (React/Vite)
  └── /api (Vite proxy in development; VITE_API_URL in deployment)
      └── Express API
          ├── JWT authentication and admin authorization middleware
          ├── Auth, complaints, notifications, feedback and AI routes
          ├── Mongoose models (User, Complaint, Notification, Feedback)
          ├── MongoDB
          └── Gemini API (server-side key only)
```

## Requirements and installation

- Node.js 20.19+ or 22.12+, npm.
- A MongoDB connection string.
- A Gemini API key for AI analysis (other app functions remain available if AI is unconfigured).

```sh
git clone <repository-url>
cd Jharkhand-CivicGuard
cd backend && npm install
cd ../frontend && npm install
```

Copy `backend/.env.example` to `backend/.env` and set the values below. Optionally copy `frontend/.env.example` to `frontend/.env` and adjust the local API target. Do not commit `.env` or put server secrets in a `VITE_*` variable.

Run the API and frontend in separate terminals:

```sh
cd backend && npm run dev
cd frontend && npm run dev
```

Open `http://localhost:5173/citizen`; the Vite development proxy forwards `/api` to `http://localhost:5000`. The admin dashboard is at `/` and requires an account whose role has been granted `admin` by a trusted operator. Do not expose admin promotion utilities publicly.

For a trusted initial administrator, register the account through the citizen portal, then run `cd backend && node src/promoteAdmin.js <registered-email>` from a secured environment with the backend `.env` configured. The utility grants the role to that specific registered account and does not print user lists.

## Environment variables

| Variable | Service | Required | Description |
| --- | --- | --- | --- |
| `PORT` | Backend | No | API listen port (default `5000`). |
| `MONGO_URI` | Backend | Yes | MongoDB connection string; keep private. |
| `JWT_SECRET` | Backend | Yes | Random secret of at least 32 characters. |
| `CLIENT_ORIGIN` | Backend | Production | Comma-separated allowed browser origins. |
| `GEMINI_API_KEY` | Backend | For AI | Gemini API key; never expose to the browser. |
| `GEMINI_MODEL` | Backend | No | Model name; defaults to `gemini-3.5-flash-lite`. |
| `VITE_API_URL` | Frontend build | Production as needed | API root including `/api`, e.g. `https://api.example.com/api`; defaults to relative `/api`. |
| `VITE_DEV_API_TARGET` | Vite dev server | No | Backend origin for local proxy (default `http://localhost:5000`). |

Generate a JWT secret with a cryptographically secure random generator. Atlas network access and database users should be scoped to the deployment environment.

## API documentation

All responses are JSON. Protected endpoints require `Authorization: Bearer <JWT>`. Admin endpoints additionally require role `admin`. Error responses use `{ "success": false, "message": "..." }`.

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| GET | `/api/health` | Public | API liveness check. |
| POST | `/api/auth/register` | Public | Register citizen (`name`, `email`, `password`). |
| POST | `/api/auth/login` | Public | Authenticate and receive JWT. |
| POST | `/api/ai/analyze` | Authenticated | Analyze `{ "description": "..." }` with Gemini. |
| POST | `/api/complaints` | Citizen | Submit complaint (`title`, `description`, `category`, `district`, `location`, advisory analysis fields). |
| GET | `/api/complaints/my` | Citizen | List current citizen's complaints. |
| GET | `/api/complaints/:id` | Owner | Retrieve own complaint for tracking. |
| GET | `/api/complaints` | Admin | List all complaints. |
| PUT | `/api/complaints/:id` | Admin | Set status to `Pending`, `In progress` or `Resolved`; creates citizen notification. |
| DELETE | `/api/complaints/:id` | Admin | Delete complaint. |
| GET | `/api/notifications` | Authenticated | List current user's notifications. |
| PUT | `/api/notifications/:id/read` | Owner | Mark own notification read. |
| POST | `/api/feedback` | Citizen/owner | Submit one 1–5 rating for own resolved complaint, with optional comment (max 500 chars). |
| GET | `/api/feedback` | Admin | Feedback rows plus count, average rating and rating distribution. |

Tracking is account-scoped; a complaint ID is not a public bearer credential. Feedback uniqueness is enforced both in application logic and with a unique database index on complaint.

## Screenshots

Screenshots can be added here after capturing the running citizen portal, admin dashboard, and feedback dashboard. No screenshots are checked into this repository currently.

## Production build and deployment

Build the frontend with `cd frontend && npm ci && npm run build`; deploy `frontend/dist` to a static hosting provider. Set `VITE_API_URL` at build time to the deployed API root (for example `https://api.example.com/api`). Serve the SPA with history fallback so `/citizen` and `/` load `index.html`.

Deploy the backend as a Node.js service using `cd backend && npm ci && npm start`. Set `MONGO_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` (exact frontend origin(s), comma separated), and optionally `GEMINI_API_KEY`, `GEMINI_MODEL`, and `PORT` in the host's secret/environment configuration. Use HTTPS, restrict Atlas network access, configure platform health checks at `/api/health`, and review provider logs without logging secrets or request bodies. The backend listens on its configured port and currently starts only when MongoDB is reachable.

## Limitations and future scope

- Live end-to-end verification requires valid MongoDB Atlas and Gemini credentials plus an authorized admin account.
- Infrastructure values are complaint-derived category counts, not verified asset-health measurements. No government system, officer directory, or dispatch integration is configured.
- Security event logs and officer management are explicitly unavailable until backed by authorized integrations and persistent models.
- Future work: automated API/integration test suite, rate limiting, audit-event persistence, account recovery, monitoring/observability, pagination, and supported government data integrations with formal authorization.
