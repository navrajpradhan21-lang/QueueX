# QueueX

QueueX is a web app for customers to find business services, join a queue, and follow their turn. Business owners can manage services and queues, view ticket activity, edit business details, and receive live queue updates in the dashboard.

## Features

- Google sign-in through Firebase Authentication and Redis-backed session cookies.
- Customer business and service discovery.
- Queue joining, multiple active service queues per customer, ticket cancellation, and ticket history.
- Customer dashboard with token number, current serving token, people ahead, and live updates.
- Owner service and queue management, including pause/resume, call next, completion, and customer lists.
- Owner analytics and editable business settings.
- Socket.IO queue events with authenticated, authorized subscriptions.

## Project layout

```text
backend/   Express API, MongoDB models, Redis sessions, Firebase Admin, Socket.IO
frontend/  React and Vite customer and business dashboards
```

## Requirements

- Node.js and npm
- MongoDB
- Redis
- A Firebase project with Google sign-in enabled

## Local setup

### 1. Configure Firebase

Create a Firebase project, enable Google as a sign-in provider, and register a Web app. Add the Web app values to `frontend/.env.local` using `frontend/.env.example` as a template.

Create a Firebase service account for the backend. Keep its private key out of source control and put the values in `backend/.env` as described in `backend/.env.example`.

For local sign-in, add `localhost` to Firebase Authentication's authorized domains.

### 2. Configure the backend

Copy `backend/.env.example` to `backend/.env`, then set `MONGO_URI` and the Firebase Admin credentials. `REDIS_URL` defaults to local Redis if omitted.

Important settings:

| Variable | Purpose |
| --- | --- |
| `PORT` | API and Socket.IO port; defaults to `5000`. |
| `MONGO_URI` | MongoDB connection string. |
| `REDIS_URL` | Redis connection string; defaults to `redis://127.0.0.1:6379`. |
| `CLIENT_URL` | Exact frontend origin allowed by credentialed HTTP and Socket.IO CORS. Use `http://localhost:5173` locally. |
| `FRONTEND_URL` | Alternate frontend origin setting supported as a fallback. |
| `FIREBASE_PROJECT_ID` | Firebase project ID used by Firebase Admin. |
| `FIREBASE_CLIENT_EMAIL` | Service account email used by Firebase Admin. |
| `FIREBASE_PRIVATE_KEY` | Service account private key. In `.env`, represent line breaks as `\n`. |

### 3. Configure the frontend

Copy `frontend/.env.example` to `frontend/.env.local` and set the Firebase Web app values. The frontend uses same-origin `/api` and `/socket.io` paths. Vite proxies these to the local backend during development; the Nginx container proxies them to the backend in Compose and production.

### 4. Install and run

Install dependencies in both projects:

```bash
cd backend
npm install
npm run dev
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The backend health check is available through the frontend origin at `http://localhost:5173/api/health`.

## Run with Docker Compose

Install Docker Desktop, copy the root environment template, and fill in the Firebase Web app and Firebase Admin values:

```powershell
Copy-Item .env.example .env
```

Start QueueX and its MongoDB and Redis services:

```bash
docker compose up --build
```

Open the frontend at `http://localhost:5173`; the API health check is at `http://localhost:5173/api/health`. Compose builds the React app into an Nginx image and starts the API after MongoDB and Redis report healthy. Nginx proxies API and Socket.IO traffic to the backend. MongoDB and Redis data persist in named Docker volumes.

Set `CLIENT_URL` to the exact browser origin before building for another host. The frontend Firebase variables are embedded into the static build, so rebuild the frontend after changing them. Keep the Firebase Admin private key only in the root `.env` file and out of source control.

## Useful commands

Run these from the relevant project directory:

| Project | Command | Description |
| --- | --- | --- |
| Backend | `npm run dev` | Start the API with Nodemon. |
| Backend | `npm start` | Start the API. |
| Frontend | `npm run dev` | Start the Vite development server. |
| Frontend | `npm run build` | Create the production build in `frontend/dist`. |
| Frontend | `npm run lint` | Run ESLint. |

## Main API routes

- `/api/auth` — login, current session, logout, and role checks.
- `/api/business` — create, list, and update businesses.
- `/api/service` — service reads and owner service management.
- `/api/queues` — queue creation, customer tickets, owner queue actions, analytics data, and ticket history.
- `/api/health` — backend health check.

Owner-only routes use the session cookie and role authorization. Queue Socket.IO subscriptions also check ownership or an active customer ticket.

## Deployment notes

1. Deploy MongoDB and Redis and set their production connection strings in the backend environment.
2. Set the Firebase Admin service account values in the backend environment and the Firebase Web app values in the frontend build environment.
3. Set `CLIENT_URL` to the exact deployed frontend origin, with no trailing slash. Configure Nginx to proxy `/api/` and `/socket.io/` to the backend service.
4. Build the frontend with `npm run build` and serve `frontend/dist` from a static host. Run the backend with `npm start` on a Node hosting service.
5. Add the deployed frontend hostname to Firebase Authentication's authorized domains and test sign-in, HTTP requests, Socket.IO updates, and cookies using separate owner and customer accounts.

The backend uses credentialed CORS and a `SameSite=Strict` session cookie. Prefer serving the frontend and API from the same site. If they use different sites, update the cookie settings in `backend/src/controllers/auth.controller.js` and verify cross-site cookie behavior over HTTPS before deployment. Never commit `.env` files or service account credentials.
