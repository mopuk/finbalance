# Frontend

The frontend is a Next.js App Router application built with React, TypeScript, Tailwind CSS, and Recharts.

## Setup

Requirements: Node.js 24 (the version used by `frontend/Dockerfile`) and npm.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). During local development, the API proxy defaults to `http://localhost:8000`; start the backend separately or set `BACKEND_API_URL` to its origin.

For Docker Compose, create `frontend/.env` (it may be empty), then run `docker compose up --build` from the repository root. Compose sets the backend service URL and API path. Do not point browser requests at Docker-only hostnames.

## Routes

- `/` — landing page and live MOEX market overview.
- `/login` and `/register` — account sign-in and registration.
- `/profile` — profile page.
- `/calculator` — financial calculator.
- `/portfolio` — analytics, transactions, portfolio positions, and forecast.

The portfolio and market data client lives in `src/entities/market/`; authentication state and requests are in `src/entities/user/`.

## API and authentication

Browser requests use the same-origin `/api` path. `next.config.ts` proxies:

- `/api/auth/*` to the Django `/auth/*` endpoints.
- `/api/market/*` to Django `/api/market/*` endpoints.

The client sends credentials for cookie-based authentication. The access and refresh tokens are HTTP-only cookies; the client attempts a refresh and retries eligible requests after an expired access token.

Configuration:

- `NEXT_PUBLIC_API_PATH` — browser API prefix; defaults to `/api`.
- `BACKEND_API_URL` — server-side rewrite destination; defaults to `http://localhost:8000`.

In Docker Compose, the backend destination must use the Compose service hostname `http://backend:8000`; this is already configured in `docker-compose.yml`.

## Scripts

```bash
npm run dev    # Start Next.js in development mode
npm run lint   # Run ESLint
npm run build  # Create a production build
npm run start  # Serve the production build
```