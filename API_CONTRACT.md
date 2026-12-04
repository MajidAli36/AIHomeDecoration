# AIHomeDecoration API Contract (Frontend readiness)

> Mobile contract for the **AIHomeDecoration backend** in `/backend`  
> (Next.js API + Prisma + Postgres + Redis/BullMQ + FastAPI AI).  
> When `EXPO_PUBLIC_API_BASE_URL` is empty, the app stays in mock mode.  
> See `backend/README.md` and `backend/ARCHITECTURE.md`.

## Configuration

| Variable | Required | Notes |
|----------|----------|-------|
| `EXPO_PUBLIC_API_BASE_URL` | No | Omit or leave empty for mock mode |

Axios client: `src/services/api/client.ts`

- Timeout: 30s
- `Authorization: Bearer <accessToken>` when a token is hydrated from SecureStore
- Normalized `AppError` codes: `NETWORK`, `TIMEOUT`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION`, `SERVER`, `UNKNOWN`, `CANCELLED`
- Request cancellation via `createCancelToken()`
- Upload progress via `apiUpload()` / `onUploadProgress`

## Mock adapters

Each domain module in `src/services/api/*Api.ts` checks `shouldUseMockAdapter()` and routes to local mock services when the API is unavailable. TanStack Query hooks live in `src/hooks/api/` for future server data; Zustand remains the client-state layer.

## Auth

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/auth/register` | Register |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/refresh` | Refresh tokens |
| POST | `/api/auth/logout` | Logout |

Module: `authApi.ts`

## Projects

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/projects` | List projects |
| POST | `/api/projects` | Create project |
| GET | `/api/projects/{projectId}` | Project details |
| PUT | `/api/projects/{projectId}` | Update project |
| DELETE | `/api/projects/{projectId}` | Delete project |

Module: `projectApi.ts`

## Rooms

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/projects/{projectId}/rooms` | List rooms |
| POST | `/api/projects/{projectId}/rooms` | Create room |
| GET | `/api/rooms/{id}` | Room details |
| PUT | `/api/rooms/{id}` | Update room |
| POST | `/api/rooms/{id}/images` | Upload room images |

Module: `roomApi.ts`

## Designs / AI jobs

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/rooms/{roomId}/designs/generate` | Start generation |
| GET | `/api/ai/jobs/{jobId}` | Poll job |
| GET | `/api/rooms/{roomId}/designs` | List designs |
| POST | `/api/designs/{designId}/save` | Save design |
| POST | `/api/designs/{designId}/regenerate` | Regenerate |

Module: `designApi.ts`

> Runware must never be called from the mobile app. Keys stay on the future backend.

## Furniture

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/furniture` | Catalogue |
| GET | `/api/furniture/{id}` | Item details |

Module: `furnitureApi.ts`

## Materials

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/materials` | Catalogue |
| GET | `/api/materials/{id}` | Item details |

Module: `materialApi.ts`

## Estimates

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/estimates` | Create estimate |
| GET | `/api/estimates` | List estimates |

Module: `estimateApi.ts`

## Subscriptions

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/subscriptions/plans` | Plans |
| GET | `/api/subscriptions/current` | Current plan |
| POST | `/api/subscriptions/upgrade` | Future paid upgrade |

Module: `subscriptionApi.ts`

Mock plan selection never claims a real purchase completed.

## Profile

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/profile` | Get profile |
| PUT | `/api/profile` | Update profile |

Module: `profileApi.ts`

## Property & Project Studio (frontend readiness)

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/developments` | List developments |
| POST | `/api/developments` | Create development |
| GET | `/api/developments/{id}` | Development details |
| GET | `/api/houses` | List 3D Property Viewer projects |
| GET | `/api/houses/{id}` | Property geometry + room graph |
| PUT | `/api/houses/{id}` | Save property view version |

Local mock: `architectureRepository` + `architectureApi` + AsyncStorage. Shared models prepare future Web Studio + backend. No ASP.NET in this stage.

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/architecture/ai/suggest` | AI Design Assistant (mock) |
| GET | `/api/architecture/developments/{id}/estimate` | Sample development cost rollup |

AI responses must carry `isMock: true` and never claim certified engineering. CAD/BIM APIs belong to Web Studio later.