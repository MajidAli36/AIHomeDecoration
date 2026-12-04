# AIHomeDecoration

**Imagine it. Design it. Live it.**

AIHomeDecoration **Mobile V1** is a React Native (Expo) customer app for AI interior design, **Property & Project Studio**, simulated room scanning, catalogues, renovation estimates, **3D Room Viewer**, and **3D Property Viewer** (expo-gl placeholder geometry).

Professional CAD, BIM, and advanced floor-plan editing are planned for a separate **Web Studio** (Next.js) — see `MOBILE_V1_SCOPE.md`.

> **Current scope:** React Native + Expo + TypeScript frontend only.  
> No ASP.NET backend, databases, or server-side payment processing in this stage.  
> The app runs independently with local data and mock services.

## Stack

- Expo SDK 58
- React Native + TypeScript (strict)
- Expo Router
- Zustand
- TanStack React Query
- Axios (API-ready, mock-first)
- AsyncStorage + Expo SecureStore

## Getting started

```bash
npm install
npm start
```

Then open in Expo Go (Android/iOS) or press `w` for web.

### Environment

Copy `.env.example` to `.env` if needed:

```bash
EXPO_PUBLIC_API_BASE_URL=
```

Leave the API URL empty to stay in **mock mode** (recommended for Mobile V1).

Product scope: **Mobile = customer app** · **Web Studio (future) = pro CAD / advanced 3D**. Details in `MOBILE_V1_SCOPE.md`.

### Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start Expo dev server |
| `npm run android` | Open Android |
| `npm run ios` | Open iOS (macOS) |
| `npm run web` | Open web |
| `npm run typecheck` | TypeScript strict check |
| `npm test` | Unit tests (Vitest) |

## Project structure

```text
app/                 Expo Router screens
src/
  components/        Reusable UI
  constants/         App constants
  hooks/             Shared hooks
  mocks/             Mock adapters & banners
  providers/         Global providers
  services/          API, storage, future feature services
  store/             Zustand stores
  theme/             Design system tokens
  types/             Shared TypeScript types
  utils/             Helpers
assets/              Images, fonts, models
docs/                Additional documentation
```

## Documentation

- [DEVELOPMENT_PROGRESS.md](./DEVELOPMENT_PROGRESS.md) — phase status
- [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) — brand & tokens
- [API_CONTRACT.md](./API_CONTRACT.md) — future backend contracts
- [TODO.md](./TODO.md) — remaining work

## Important product rules

- Room scanning is **simulated** and must not be treated as accurate measurement.
- AI generation / AI Design Assistant are **simulated** until a backend exists.
- Sample prices are **not** market prices.
- Mock subscriptions never claim a real purchase.
- Never store Runware or payment secrets in the app.
- 3D viewers use **expo-gl placeholder boxes** — not realistic GLB meshes.
- Industry templates are **planning visuals only**, not certified engineering.
- Mobile is **not** a professional CAD / BIM tool.
# AIHomeDecoration
