# AIHomeDecoration Backend

Scalable backend for the Expo **AIHomeDecoration** mobile app.

**Stack:** Next.js (API) · Prisma · PostgreSQL + **pgvector** · Redis + BullMQ · FastAPI (AI) · Cloudflare R2 · Docker

See [ARCHITECTURE.md](./ARCHITECTURE.md).

## Mental model (separate apps)

| Piece | Where it runs | Notes |
|-------|---------------|--------|
| **Expo mobile app** | Outside Docker (`expo start` / EAS) | Only needs `EXPO_PUBLIC_API_BASE_URL` |
| **API** | Docker service `api` (:3001) | JWT REST for the app |
| **Worker** | Docker service `worker` | BullMQ jobs (design / rates / embeddings) |
| **AI** | Docker service `ai` (:8000 internal) | FastAPI image stub |
| **Postgres + pgvector** | Docker service `postgres` | **Same DB** — vectors are an extension, not a second database |
| **Redis** | Docker service `redis` | Cache + queues |

Postgres image is `pgvector/pgvector:pg16`. There is no separate “vector DB” product in this stack.

## Windows note

This repo folder contains `&` in the path (`AIInteriorDesign&Renovation`), which can break some `cmd.exe` npm scripts. Prefer `node ./node_modules/prisma/build/index.js …` when running Prisma on the host, or use Docker Compose (recommended).

---

## Recommended: full Docker stack (production-style)

### 1) Env

```bash
cd backend
cp .env.example .env
```

Edit JWT secrets before sharing the stack.

### 2) Build & start services

```bash
docker compose up -d --build
```

Starts: **postgres**, **redis**, **ai**, **api**, **worker**.

### 3) Bootstrap DB (schema + indexes + seed)

One-shot tool profile:

```bash
docker compose --profile tools run --rm bootstrap
```

This runs `prisma db push`, applies [`scripts/pgvector-embeddings.sql`](./scripts/pgvector-embeddings.sql) (HNSW + trigram + list indexes), then seeds demo data. Bootstrap is a one-shot tool (not started by plain `up`).

### 4) Health check

```bash
curl http://localhost:3001/api/health
```

Expect `"status":"ok"` with Postgres + Redis up.

### 5) Link Expo (separate app — not in Docker)

Repo root `.env`:

```bash
EXPO_PUBLIC_API_BASE_URL=http://localhost:3001
```

- Android emulator: `http://10.0.2.2:3001`
- Physical device: `http://<your-LAN-IP>:3001`

Then `npm start` in the Expo app.

### Demo login (after bootstrap)

- Email: `demo@aihomedecoration.app`
- Password: `Password123!`

### Production-ish overrides (hide DB/Redis ports)

```bash
docker compose -f docker-compose.yml -f docker-compose.prod.yml --env-file .env up -d --build
docker compose -f docker-compose.yml -f docker-compose.prod.yml --profile tools run --rm bootstrap
```

Only the API port (`API_PORT`, default 3001) is published. Postgres/Redis/AI stay on the internal Docker network.

---

## Alternative: infra in Docker, API/worker on host

Useful for day-to-day TypeScript debugging.

```bash
cd backend
docker compose up postgres redis ai -d
cd api
cp .env.example .env   # DATABASE_URL uses localhost
npm install
node ./node_modules/prisma/build/index.js db push
# indexes:
Get-Content ../scripts/pgvector-embeddings.sql | docker exec -i aihomedecoration-postgres psql -U aihomedecoration -d aihomedecoration
npm run prisma:seed
npm run dev
```

Worker (second terminal): set the same `DATABASE_URL` / `REDIS_URL` / `AI_SERVICE_URL` (localhost) and run `npx tsx src/index.ts`.

---

## Queues

| Queue | Purpose |
|-------|---------|
| `design-jobs` | AI generation |
| `rate-jobs` | Soft-refresh country rate books + bust Redis cache |
| `embedding-jobs` | Upsert pgvector embeddings |

## API routes (mobile contract)

| Method | Path |
|--------|------|
| GET | `/api/health` (checks Postgres + Redis) |
| POST | `/api/auth/register` · `/login` · `/refresh` · `/logout` |
| CRUD | `/api/projects` · `/api/projects/{id}` |
| Rooms | `/api/projects/{projectId}/rooms` · `/api/rooms/{id}` · `/images` |
| Estimates | `GET/POST /api/estimates` |
| Rates | `GET /api/rates/{countryCode}` (Redis-cached country books) |
| Search | `GET /api/search/similar?entityType=furniture&entityId=…` (pgvector) |
| Profile | `GET/PUT /api/profile` |
| Catalogue | `/api/furniture` · `/api/materials` |
| Subs | `/api/subscriptions/plans` · `/current` · `/upgrade` |
| AI | `POST /api/rooms/{id}/designs/generate` · `GET /api/ai/jobs/{jobId}` |

Responses match Expo `apiRequest<T>` (**body = T**, JWT Bearer).

## Redis

- Connection: `REDIS_URL`
- Cache keys: `ahd:rates:v1:*`, `ahd:furniture:v1:*`, `ahd:materials:v1:*`, `ahd:similar:v1:*`
- TTL env: `CACHE_TTL_RATES`, `CACHE_TTL_CATALOGUE`

## Hosted / staging DB (careful)

1. Create a **staging** Postgres (Neon/RDS/Supabase) with pgvector enabled — do not point casual local work at live customer prod.
2. Set `DATABASE_URL` (and Redis) in `backend/.env`.
3. Run bootstrap against that URL (or `prisma db push` + SQL + seed).
4. Keep Expo pointed at your API host, not at the database.

## R2

Set `R2_*` in env. Empty = placeholder image URLs.

## Production notes

- Put API behind HTTPS + connection pooler (PgBouncer / Prisma Accelerate)
- Run 2+ API replicas + 1+ workers
- Keep AI provider keys only in FastAPI / secrets manager
- Never call AI providers from the mobile app
- Monitor Redis hit ratio and slow Postgres queries (`pg_stat_statements`)
