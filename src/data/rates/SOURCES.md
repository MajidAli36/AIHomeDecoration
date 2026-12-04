# Where to pick construction rates

Rates here are **country-wise market samples for planning**, not live dealer quotes and not city-by-city books.
Local quotes commonly land about **±5%** of the mid estimate — the app shows that band on every estimate.

## Pakistan (primary)

| Item (local name) | Where to check |
|-------------------|----------------|
| Cement (50kg) | Brand depots (Lucky, Bestway, DG, Maple Leaf), trade sites |
| Sarya G40 / G60 | Steel yards, mill dealers |
| Brick (1st class) | Kiln / material yards |
| Sand | Material yards (river / crush sand) |
| Bajri / crush | Crushers / yards |
| Mason / mistri, helper | Local day rates |

Use a **national average** in `countries/PK.json`. City differences are absorbed by the ±5% band + contingency, not separate city cards.

## Other countries

| Country file | Local naming examples | Sources |
|--------------|----------------------|---------|
| `US.json` | Rebar, gravel, latex paint, labor | ENR / RSMeans / yards |
| `AE.json` | Block, reinforcement steel, emulsion | Dubai/Abu Dhabi suppliers |
| `GB.json` | Bricklayer, ballast, emulsion, render | BCIS / merchants |
| `SA.json` | Block, rebar (USD display) | Local suppliers / BOQs |
| `OTHER.json` | Generic international (USD) | Fallback until a dedicated book exists |

Do **not** invent foreign rates by only converting PKR with FX.

## Files

```
src/data/rates/countries/
  PK.json  US.json  AE.json  GB.json  SA.json  OTHER.json
```

Each book includes:
- Localized **material names** and **units**
- Localized **scope labels** (e.g. Grey structure vs Structure / shell)
- Localized **quantity labels** (Sarya vs Rebar, Bajri vs Aggregate)
- Economy / standard / premium tiers

## How AIHomeDecoration uses them

1. Region preference picks the country book (`resolveRates.getRateCard(countryCode)`).
2. Estimates never select a city for rates — city setting stays for contractors / catalogue only.
3. Line items, labour labels, and quantity chips use that country’s wording.
4. Mid total + **±5%** band is stored on every estimate.
5. Future: daily backend job refreshes the same JSON shape.
