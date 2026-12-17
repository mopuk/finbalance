# FinBalance

FinBalance is a personal finance application for budgeting, financial calculations, and tracking a MOEX investment portfolio. The project includes a Django REST API and a Next.js web client.

## Features

- Compound-interest, budget, and unit-economics calculations.
- MOEX security search and market overview.
- User-specific investment transactions, portfolio valuation, and forecasts.
- Email-and-password authentication using HTTP-only JWT cookies.

## Technology

- **Backend:** Python 3.14, Django 6.1, Django REST Framework, PostgreSQL, pytest.
- **Frontend:** Next.js 16, React 19, TypeScript, Tailwind CSS, Recharts.
- **Local orchestration:** Docker Compose.

## Run with Docker Compose

Prerequisites: Docker Engine and the Docker Compose plugin.

1. Create `backend/.env` with the required settings:

   ```dotenv
   SECRET_KEY=replace-with-a-long-random-secret
   DATABASE_URI=postgresql://finbalance:replace-with-a-password@db:5432/finbalance
   POSTGRES_DB=finbalance
   POSTGRES_USER=finbalance
   POSTGRES_PASSWORD=replace-with-a-password
   ```

   Use the same database name, user, and password in `DATABASE_URI` and the `POSTGRES_*` values. Keep real secrets in local environment files; do not commit them.

2. Create `frontend/.env`. It can be empty for the default Docker setup; the browser API path and backend proxy destination are configured by Compose.

3. Start the application from the repository root:

   ```bash
   docker compose up --build
   ```

   The backend waits for PostgreSQL and applies migrations at startup.

4. Open [http://localhost:3000](http://localhost:3000). The API is available through the same-origin `/api` proxy. Django's admin is at [http://localhost:8000/admin/](http://localhost:8000/admin/).

To stop the containers, press Ctrl+C or run `docker compose down`. The PostgreSQL data volume is preserved; add `-v` only if you intend to delete that data.

## Run locally without Docker

Start PostgreSQL and create a database, then configure `backend/.env` with `SECRET_KEY` and a `DATABASE_URI` pointing to that database. The backend loads that file when Django settings initialize.

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

In another terminal:

```bash
cd frontend
npm ci
npm run dev
```

The Next.js proxy defaults to `http://localhost:8000`. Set `BACKEND_API_URL` if the backend runs elsewhere. `NEXT_PUBLIC_API_PATH` defaults to `/api`.

## Documentation

- [Backend guide](backend/README.md): setup, API endpoints, configuration, and tests.
- [Frontend guide](frontend/README.md): development, routes, API proxy, and available scripts.

## Development checks

```bash
cd backend
pytest
```

```bash
cd frontend
npm run lint
npm run build
```

## External data and certificates

Market data is retrieved from the MOEX ISS API. Backend requests use the system CA roots plus the project certificate bundle at `backend/certs/moex_ca_bundle.pem`; certificate verification remains enabled.
