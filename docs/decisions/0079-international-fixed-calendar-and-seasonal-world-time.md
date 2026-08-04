# ADR 0079 — International Fixed Calendar and seasonal world time

## Status

Accepted and implemented in schema 54.

## Context

The seeded climate model can reconstruct world weather for any region and date, but the world still
lacks a player-facing chronology. Seasonal content also needs a stable shared clock that does not
reuse player-local care days or PvP season terminology.

The calendar must make the world feel alive without requiring accelerated time, rewriting historical
expedition snapshots, or creating one-time evolution opportunities that disappear for months.

## Decision

Digital Realms uses the structure of the International Fixed Calendar as its global civil calendar.

- The civil year contains thirteen months of twenty-eight days.
- Month order is Brumel, Rivia, Viren, Floren, Aureth, Celes, Sol, Zephra, Fructa, Vesper, Nivara,
  Umbrin, and Stillara.
- Every ordinary month contains exactly four seven-day weeks.
- Weekday order is Luma, Terra, Virida, Caela, Fera, Vespera, and Noctis.
- Year Day follows Stillara 28 and belongs to no month or week.
- Leap Day appears after Celes 28 and before Sol 1 in leap years and belongs to no month or week.
- Leap years follow the proleptic Gregorian rule.
- The world date changes at 00:00 UTC.
- The first implementation keeps one world day equal to one real day.
- The civil year number initially matches the corresponding Gregorian year. A lore era label may be
  added later without changing date arithmetic.

Player-local daily rhythm, care deadlines, training, expeditions, and biological clocks remain based
on authoritative timestamps. The calendar is a shared world-content context, not a replacement for
elapsed-time mechanics.

## Five world seasons

Thirteen equal months do not divide naturally into four equal seasonal blocks. The world therefore
uses five named ecological seasons:

| Season key | Display name | Calendar span | Broad character |
|---|---|---|---|
| `season.rootwake` | Rootwake | Brumel–Viren | thaw, emergence, first migrations |
| `season.bloomreach` | Bloomreach | Floren–Celes | growth, nesting, medicinal abundance |
| `season.high_sol` | High Sol | Leap Day and Sol | heat, storms, rapid flowering, anomalies |
| `season.driftfall` | Driftfall | Zephra–Vesper | seed dispersal, drying, harvest, migration |
| `season.deepquiet` | Deepquiet | Nivara–Stillara and Year Day | dormancy, cold, exposed ruins, memory |

Each ordinary month also has four predictable ecological phases matching its four weeks:

1. opening;
2. rising;
3. crest;
4. turning.

These phases support weekly event rotation without inventing a second calendar.

## Regional expression

The global season does not directly select weather. It modifies continuous climate inputs such as
solar warmth, moisture availability, instability, and biological activity. The seeded regional
climate model still resolves the actual weather.

Every region provides a local seasonal expression. For example, High Sol may mean warm storms in
Mosslight Shallows, glass heat in Rootglass Ravine, and a storm crown in Windscar Canopy.

## Special days

Canonical calendar keys remain `year_day` and `leap_day`. Player-facing lore subtitles can be
localized independently.

Canonical display names:

- Year Day — Day of Returning Paths;
- Leap Day — The Between Day.

These days may host global celebrations or unusual ecology, but ordinary care and elapsed-time
systems continue. Weekly competitive resets must use their own timestamp cadence and must not depend
on calendar weekday labels.

## Seasonal gameplay rules

- Seasonal encounters, materials, ambient presentation, migrations, and research observations return
  every year.
- Ordinary permanent evolution routes must not require a single narrow real-world seasonal window.
  Seasonal evidence must have an alternative route or remain useful when the season returns.
- Weather remains the immediate field condition; season describes slower ecological context.
- Historical expedition weather and event snapshots remain immutable.
- Calendar and season rules are versioned separately from the world-weather seed.

## Implementation boundary

- SpaceTimeDB persists exactly one current world-date row and one scheduled reconciliation at the
  following 00:00 UTC boundary.
- Public `world_calendar` and `world_region_seasons` views expose shared, non-player-specific world
  context.
- The seeded weather model receives global and regional seasonal climate modifiers before resolving
  each six-hour weather window.
- The application shell exposes the current date and season, while `/calendar` renders the complete
  thirteen-month year and all current First Reach expressions.
- Seasonal encounter catalogs, migration-specific species pools, and seasonal research observations
  remain a later content phase built on this foundation.

## Consequences

- The calendar is regular and easy to render as a reusable 28-day month grid.
- Sol becomes a meaningful world event rather than merely an extra month.
- Monthly content can change every four weeks and ecological phase content every week while the world
  still advances at a readable real-time pace.
- New regions can reuse the same global season while defining very different local manifestations.
- A later decision may introduce a lore era, moons, tides, or astronomical cycles without replacing
  the civil calendar.
