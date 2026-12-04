# AIHomeDecoration Design System

## Brand

- **Name:** AIHomeDecoration  
- **Tagline:** Imagine it. Design it. Live it.  
- **Direction:** Premium calm interiors — Apple Home / Airbnb / Things 3 inspired

## Colour palette

Follows system light/dark via `ThemeProvider` + `useTheme()`.

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| background | `#F7F7F5` | `#0E0E10` | App background |
| surface | `#FFFFFF` | `#1A1A1D` | Cards |
| surfaceMuted | `#F0EFEC` | `#232327` | Secondary fills |
| textPrimary | `#111111` | `#F5F5F7` | Headings, body |
| textSecondary | `#6B6B6F` | `#A1A1A6` | Meta |
| textTertiary | `#9C9CA0` | `#6E6E73` | Captions, inactive tabs |
| accent | `#2F5D50` | `#5B9A88` | Primary buttons, active tab, links |
| border | `rgba(0,0,0,0.06)` | `rgba(255,255,255,0.08)` | Hairlines |

## Typography

System font (SF / Roboto). Scale: largeTitle → caption. Prefer weight/color hierarchy.

## Spacing / radius / shadows

4-pt grid · screen padding 20 · radius sm/md/lg/pill · soft shadows (prefer hairlines).

## Components

`ScreenHeader`, `SectionHeader`, `Card`/`AppCard`, `ImageCard`, `ProductCard`, `Chip`, `ActionTile`, `ListRow`/`ListGroup`, `PrimaryButton`/`SecondaryButton`/`TextButton`, `Skeleton`, `EmptyState`, `PressableScale`.

Import via `@/components`. Theme via `useTheme()` from `@/theme`.
