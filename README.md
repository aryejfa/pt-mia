# Reelmark — Movie Review Application

Reelmark is a small full-stack movie discovery application. Authenticated users can search OMDb, browse full movie details, and create or update a private score for each movie.

## Stack

- Vue 3, Vue Router, and Vite
- Node.js 22 and Express 5
- PostgreSQL 16
- JWT authentication and bcrypt password hashing
- OMDb API, accessed only by the backend
- Docker Compose and nginx

## Quick start with Docker

Requirements: Docker with Docker Compose and an [OMDb API key](https://www.omdbapi.com/apikey.aspx). Node.js and PostgreSQL do not need to be installed locally.

1. Create the environment file:

   ```bash
   cp .env.example .env
   ```

2. Set a real `OMDB_API_KEY` and a long random `JWT_SECRET` in `.env`.

   The OMDb key must also be activated using the confirmation link sent by OMDb. An
   unactivated or mistyped key will return `OMDB_INVALID_API_KEY` from the backend.

3. Build and start the complete application:

   ```bash
   docker compose up --build
   ```

4. Open [http://localhost:8080](http://localhost:8080).

The database tables and default user are created automatically when the backend starts.

Default credentials (unless changed in `.env`):

```text
Email: reviewer@example.com
Password: Movie123!
```

Authentication is performed against the seeded PostgreSQL record; the credentials are not used as a hardcoded authentication list.

## Configuration

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `OMDB_API_KEY` | Yes | — | Server-side OMDb access |
| `JWT_SECRET` | Yes | — | JWT signature secret |
| `JWT_EXPIRES_IN` | No | `2h` | Authentication lifetime |
| `APP_PORT` | No | `8080` | Browser-facing port |
| `APP_BIND_ADDRESS` | No | `0.0.0.0` | Interface used by the frontend container port |
| `APP_ORIGIN` | No | `http://localhost:8080` | Allowed browser origin; set the real HTTPS origin in production |
| `DB_PORT` | No | `5433` | PostgreSQL host port used only by the DBeaver override |
| `SEED_USER_EMAIL` | No | `reviewer@example.com` | Initial login email |
| `SEED_USER_PASSWORD` | No | `Movie123!` | Initial login password |
| `POSTGRES_DB` | No | `movie_review` | Database name |
| `POSTGRES_USER` | No | `movie_user` | Database user |
| `POSTGRES_PASSWORD` | No | `movie_password` | Database password |

The OMDb key remains inside the backend container and is never included in the browser bundle.

If movie search reports that the OMDb key is invalid, verify the key directly with OMDb,
check that its activation email was confirmed, update `.env`, and recreate the backend:

```bash
docker compose up --build -d backend frontend
```

## Production container profile

The default `docker-compose.yml` is the production-oriented profile. It includes:

- multi-stage, lockfile-based builds;
- non-root backend and nginx processes;
- an internal-only database network and no published database port;
- read-only application filesystems with small writable `tmpfs` mounts;
- dropped Linux capabilities and `no-new-privileges`;
- service health checks, dependency readiness, graceful shutdown, and restart policies;
- CPU, memory, PID, and rotated JSON log limits;
- nginx proxy timeouts, static asset caching, and baseline security headers.

For an internet deployment, use strong unique values for `JWT_SECRET`,
`POSTGRES_PASSWORD`, and `SEED_USER_PASSWORD`, set `APP_ORIGIN` to the public HTTPS
URL, and terminate TLS at a trusted ingress/load balancer or reverse proxy. Start with:

```bash
docker compose config --quiet
docker compose up --build -d
docker compose ps
```

The default stack intentionally does not expose PostgreSQL. To connect DBeaver during
local administration, add the localhost-only override:

```bash
docker compose -f docker-compose.yml -f docker-compose.dbeaver.yml up -d database backend frontend
```

Then connect DBeaver to `localhost:5433`. Do not use this override on a public server.

## Application routes

- `/login` — public login screen
- `/movies` — protected search and paginated results
- `/movies/:imdbId` — protected full movie details and personal scoring

Successful API responses include the required `X-Test-Header: ayylmao`. The SPA root document includes `<meta name="ayylmao" content="ayylmao">`, so it applies to every client route.

## API

| Method | Route | Authentication | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | No | Health check |
| `POST` | `/api/auth/login` | No | Database-backed login |
| `GET` | `/api/movies/top` | Bearer JWT | Curated top movies loaded from OMDb |
| `GET` | `/api/movies/search?q=batman&page=1` | Bearer JWT | Search OMDb through backend |
| `GET` | `/api/movies/:imdbId` | Bearer JWT | Movie detail and current user's score |
| `PUT` | `/api/movies/:imdbId/score` | Bearer JWT | Create or update a score from 1–10 |

A complete set of copy-ready success and failure cURL examples is available in
[`docs/curl-collection.md`](docs/curl-collection.md).

## Useful commands

```bash
# Run in the background
docker compose up --build -d

# Follow service logs
docker compose logs -f

# Stop containers while keeping scores
docker compose down

# Stop and delete the database volume (scores will be lost)
docker compose down --volumes
```

## Local development and checks

For local development only, Node.js 22 and a PostgreSQL instance are required. Set the backend environment variables, then run:

```bash
cd backend
npm install
npm run dev
```

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Build verification:

```bash
cd frontend && npm run build
cd ../backend && npm test
```

## Data and failure behavior

Only users and user-specific movie scores are persisted. OMDb metadata is never stored. The `(user_id, imdb_id)` unique constraint guarantees one current score per user and movie. Search no-match responses are normalized as successful empty results, while provider, network, validation, and authentication failures remain distinct errors for the UI.

The initial Movie List displays a curated set of top titles. Only their IMDb identifiers
are configured locally; all displayed metadata is fetched from OMDb and cached in backend
memory for one hour to reduce provider requests. It is not persisted to PostgreSQL.

Very broad OMDb searches (for example, two-letter generic terms) return a controlled
`SEARCH_TOO_BROAD` response so the UI can ask for a more specific title instead of
presenting it as a provider outage.
