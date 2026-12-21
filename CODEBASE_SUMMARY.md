# QueueX Codebase Summary

## What the project does

QueueX is a web application for joining and managing business queues. Customers can find active queues and claim tokens. Business owners can create businesses, manage services, create service queues, and pause, resume, call, and complete customers.

## Repository layout

- `frontend/` — React and Vite single-page application.
- `backend/` — Express API backed by MongoDB, Redis, and Firebase Admin.
- `frontend/src/pages/` — Home, sign-in, role choice (`Continue`), customer, queue selection, business creation, and business dashboard pages.
- `frontend/src/components/business/` — Business service management and queue management UI components.
- `frontend/src/components/layout/` — Shared navigation and footer.
- `frontend/src/store/` — Redux Toolkit store and user/session state.
- `frontend/src/lib/` — Firebase client initialization, Google sign-in, and the shared credentialed API helper.
- `backend/src/routes/` — Authentication, business, and service routes.
- `backend/src/controllers/` — API request handlers.
- `backend/src/models/` — Mongoose User, Business, and Service models.
- `backend/src/middleware/` — Cookie-session authentication and role authorization.
- `backend/src/config/` — MongoDB, Redis, and Firebase Admin setup.

## Frontend

The frontend uses React 19, React Router, Tailwind CSS, Redux Toolkit, React Redux, Firebase Authentication, and Vite. Its routes include `/`, `/signin`, `/continue`, `/customer`, `/createbusiness`, `/mybusiness`, and `/queues/:businessId`.

Google sign-in uses Firebase popup authentication. The client obtains a Firebase ID token and posts it to the backend; the backend verifies it and creates a Redis-backed session cookie. Redux holds the current user and restores it from the backend session on app startup. The navbar displays the user's profile image or initials and provides sign-out.

The Continue page checks the signed-in user's businesses before routing to the business dashboard or business creation page. The business dashboard lets owners manage services and service queues. Service forms and queue controls live in reusable components under `frontend/src/components/business/`. Its left navigation stays fixed while the main panel scrolls, and the active section is highlighted.

Useful commands, run from `frontend/`:

- `npm run dev` — start the Vite development server.
- `npm run build` — create a production build.
- `npm run lint` — run ESLint.

## Backend

The Express API uses MongoDB/Mongoose for application data, Redis for sessions, Firebase Admin to verify Firebase ID tokens, and cookie-based sessions. CORS is configured to allow the frontend origin with credentials.

Main API areas:

- `/api/auth` — login, current session (`GET /me`), logout, and role-check routes.
- `/api/business` — create a business and list the current owner's businesses.
- `/api/services` — public service reads and owner-protected service create/update/delete operations.
- `/api/queues` — create queues, list queues for customers or owners, join queues, pause/resume queues, call the next customer, complete service, and cancel tickets.
- `/api/health` — API health check.

Useful commands, run from `backend/`:

- `npm run dev` — start with Nodemon.
- `npm start` — start the server.

## Configuration and packaging

Use `frontend/.env.example` as the template for Firebase web configuration and `VITE_API_URL`. The backend requires environment configuration for MongoDB, Redis, Firebase Admin credentials, and the allowed frontend origin. Environment files containing credentials are deliberately excluded from this archive; do not share service-account private keys.

The archive includes the application source, static frontend assets, package manifests and lockfiles, Vite/ESLint configuration, and this summary. It excludes `.env` files, `node_modules`, build output, and Git metadata so it is smaller and safer to upload.
