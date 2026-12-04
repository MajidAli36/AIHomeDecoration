# AIHomeDecoration — Development Progress

## Current phase

**Mobile V1 scope refinement** ✅ — customer creation / AI / visualization  
**Property & Project Studio** ✅ · **3D Room Viewer** ✅ · **3D Property Viewer** ✅  

See `MOBILE_V1_SCOPE.md` for the mobile vs future Web Studio split.

## What’s inside the mobile app

| # | Module | Notes |
|---|--------|-------|
| 1 | Auth and Profile | Mock login, profile edit |
| 2 | Dashboard | Home shortcuts |
| 3 | Projects and Rooms | CRUD |
| 4 | Photos and Camera | Room photos / capture |
| 5 | Room Scanning | **Simulated** — not accurate AR |
| 6 | AI Designs | **Simulated** generation |
| 7 | Property and Project Studio | Industry templates + hierarchy |
| 8 | Create Property Wizard | 10-step shared flow |
| 9 | Furniture & Materials | Catalogues + industry placeholders |
| 10 | 3D Room Viewer | expo-gl boxes / footprints (not GLB) |
| 11 | 3D Property Viewer | Dollhouse / plan overview / walk view |
| 12 | Renovation Estimates | Sample pricing |
| 13 | AI Credits | Weighted mock credits |
| 14 | Mock Subscriptions | No real payments |
| 15 | Settings and Preferences | Language, units, about |

Plus: **AI Design Assistant** (mocked architecture / style concepts).

## Out of mobile V1 (Web Studio later)

Professional CAD · advanced floor-plan editing · complex wall geometry · construction drawings · structural / BIM · advanced multi-floor architectural editing.

## Navigation

Home · Explore · **Studio** (Property & Project Studio) · Projects · Profile  

## Capability honesty

| Capability | Status |
|------------|--------|
| Customer project / property creation | Implemented (local) |
| AI designs & AI Design Assistant | Simulated |
| 3D Room / Property Viewers | Implemented (placeholder geometry) |
| Plan overview mode | Implemented (view — not CAD) |
| Scan accuracy | Simulated only |
| Professional CAD / BIM | Planned (Web Studio) |

## Tests

- `npm run typecheck`
- `npm test`

## Known limitations

- No ASP.NET / DB / real payments / Runware from the app  
- Box geometry via expo-gl (Expo Go compatible)  
- Industry templates are planning visuals only  
