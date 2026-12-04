# AIHomeDecoration Backend Architecture

Scalable backend for the Expo mobile app (`API_CONTRACT.md`).

```text
┌─────────────────┐     ┌─────────────────┐
│ Expo (RN)       │     │ Future Web      │
│ AIHomeDecoration│     │ (Next.js UI)    │
└────────┬────────┘     └────────┬────────┘
         │  REST JWT             │
         ▼                       ▼
┌────────────────────────────────────────┐
│ Next.js API (TypeScript)               │
│ /api/auth · projects · rooms ·         │
│ estimates · rates · search · designs   │
└────────┬───────────────┬───────────────┘
         │               │ enqueue jobs
         ▼               ▼
┌──────────────┐  ┌──────────────────────────────┐
│ PostgreSQL   │  │ Redis 7 (AOF + LRU)          │
│ + Prisma     │  │ · catalogue / rates cache    │
│ + pgvector   │  │ · BullMQ queues              │
│ indexes      │  └──────────┬───────────────────┘
└──────────────┘             │
                             ▼
                  ┌──────────────────────┐
                  │ Worker (Node/TS)     │
                  │ design · rates ·     │
                  │ embedding jobs       │
                  └──────────┬───────────┘
                             ▼
                  ┌──────────────────────┐
                  │ FastAPI (Python)     │
                  │ image-to-image stub  │
                  └──────────┬───────────┘
                             ▼
                  ┌──────────────────────┐
                  │ Cloudflare R2        │
                  └──────────────────────┘
```

## Data model highlights

| Area | Approach |
|------|----------|
| **Rates** | Country books (`country_rate_books` + lines), Redis cache `ahd:rates:v1:{CC}` |
| **Catalogues** | Indexed `active+category` / `active+country+name`; Redis cache; cursor `limit` |
| **Estimates** | Country code + ±5% variance columns; list queries indexed by `userId, updatedAt` |
| **pgvector** | `embeddings.embedding vector(1536)` + HNSW cosine index; `/api/search/similar` |
| **Redis** | AOF persistence, `allkeys-lru`, BullMQ for design / rates / embeddings |

## Query rules

1. Always filter by ownership (`userId`) before joins.
2. Prefer `select` / limited `include` over full graphs.
3. Cap lists with `limit` (default 40–50, max 100) + optional `cursor`.
4. Cache hot read paths (rates, unfiltered catalogues) in Redis with TTL.
5. Similarity search uses indexed `<=>` distance; results cached briefly.

## Mobile link

Expo stays a **separate application** (not a Docker service). Backend stack:

```bash
cd backend
cp .env.example .env
docker compose up -d --build
docker compose --profile tools run --rm bootstrap
```

```bash
EXPO_PUBLIC_API_BASE_URL=http://localhost:3001
```

Production-ish (DB/Redis not published): `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`

## Scale path

1. **Launch:** `docker compose` → 1 API, 1 Postgres+pgvector, 1 Redis, 1 worker, 1 AI  
2. **Growth:** API replicas + PgBouncer + Redis hit-ratio monitoring  
3. **Heavy AI / embeddings:** more workers; keep FastAPI + embedding jobs separate queues
