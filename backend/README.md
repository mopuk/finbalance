# Backend

The backend is a Django application split into three main areas:

- `market/` provides MOEX search and market data, user-owned investment transactions, portfolio valuation, and forecasts.
- `calculator/` contains the compound-interest, remaining-budget, and unit-economics calculation services, plus the legacy calculator page.
- `users/` provides the custom email-based user model and cookie-based JWT authentication.

Market calculations live in `market/services/analytics.py`; views validate requests, call services, and serialize responses.

## Requirements and setup

Use Python 3.14 or the version specified by `backend/Dockerfile`, and PostgreSQL. From this directory:

```bash
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

Create a `.env` file in `backend/`:

```dotenv
SECRET_KEY=replace-with-a-long-random-secret
DATABASE_URI=postgresql://finbalance:replace-with-a-password@localhost:5432/finbalance
```

The database must already exist. Never commit real credentials. `DATABASE_URI` is parsed by `dj-database-url`.

```bash
python manage.py migrate
python manage.py runserver
```

Run the backend tests with:

```bash
pytest
```

From the repository root, Docker Compose supplies the database service and runs migrations before starting Django. See the [root setup guide](../README.md#run-with-docker-compose).

## API

The Next.js frontend exposes the backend under `/api`; its rewrites send `/api/auth/...` to Django's `/auth/...` routes and `/api/market/...` to `/api/market/...`. Use trailing slashes on Django endpoints.

### Authentication (`/auth/`)

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/auth/register/` | Public | Create an account and set auth cookies |
| `POST` | `/auth/login/` | Public | Authenticate and set auth cookies |
| `POST` | `/auth/refresh/` | Public, refresh cookie required | Refresh the access token |
| `POST` | `/auth/logout/` | Authenticated | Blacklist refresh token and clear cookies |
| `GET` | `/auth/me/` | Authenticated | Return the current user |

Authentication uses HTTP-only cookies. The access token is available to the API globally; the refresh cookie is scoped to the refresh route.

### Market (`/api/market/`)

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/overview/` | Public | Cached index and popular-share overview |
| `GET` | `/securities/` | Public | Search MOEX securities; accepts `q` and `security_type` (`stock_shares` or `stock_bonds`) |
| `GET`, `POST` | `/transactions/` | Authenticated | List the current user's transactions or create one |
| `DELETE` | `/transactions/<id>/` | Authenticated | Delete the current user's transaction |
| `GET` | `/portfolio/` | Authenticated | Portfolio totals and positions; optional `security_type` filter |
| `GET` | `/portfolio/forecast/` | Authenticated | Portfolio metrics and forecast; accepts `years`, `target_secid`, `monthly_contribution`, and `annual_inflation_percent` |

Transaction list filters: `security_type` (`SHARES` or `BONDS`) and `secid`. Transaction creation validates positive price/quantity and disallows sells that would make the dated transaction history negative. Deletion is rejected if the remaining history would contain an unfunded sale. Portfolio forecast validation errors are returned as `422`; unavailable MOEX data returns `503`.

### Other application routes

- `/calculator/` serves the legacy Django calculator page.
- `/admin/` is Django admin.
- `/api-auth/` exposes DRF's browsable API login routes.

## Configuration and external services

- Required backend environment variables: `SECRET_KEY`, `DATABASE_URI`.
- Docker Compose also reads `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD` to initialize PostgreSQL.
- MOEX data comes from the MOEX ISS API. `market/services/moex_client.py` creates a verified SSL context from certifi roots and `certs/moex_ca_bundle.pem`.
- The current settings configure local development (including `DEBUG` and HTTP cookies). Review and harden Django settings, CORS/CSRF trusted origins, allowed hosts, and secure cookie flags before deploying to production.
