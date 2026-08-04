# Phase 68 — International Fixed Calendar and First Reach seasonal foundation

## Status

Delivered locally as module `0.76.0-world-calendar-seasons`, schema 54.

## Goal

Introduce a server-authoritative world date based on the International Fixed Calendar, establish five
recurring ecological seasons, and define the first expandable world-map slice around Nova Nest.

## Delivered scope

- pure calendar conversion and season-selection domain functions;
- corresponding Gregorian year with thirteen 28-day months;
- Year Day and Leap Day outside the month and week cycle;
- global UTC world-day boundary;
- one persisted current-world-date row and one scheduled daily reconciliation;
- public calendar and regional-season projections;
- compact calendar presentation in the application shell and expedition screen;
- content definitions for Nova Nest and the three current expedition regions;
- local seasonal expressions that can influence expeditions without exposing private outcomes.

## Schema

Schema 54 adds:

- `world_calendar_state`;
- scheduled `world_calendar_schedule`;
- public caller-safe calendar projections.

Region definitions and seasonal rules should remain content or pure domain data rather than mutable
per-player tables.

## Acceptance

1. Every timestamp maps deterministically to one International Fixed Calendar date.
2. Conversion is correct across ordinary years, leap years, century exceptions, Leap Day, and Year
   Day.
3. World date changes globally at 00:00 UTC without mutating every player.
4. Player-local care rhythm and elapsed-time mechanics remain unchanged.
5. Every ordinary date has a stable month, day, week, weekday, monthly phase, and global season.
6. Intercalary days have no month, week, or weekday and receive explicit special-day keys.
7. The first three expedition regions expose distinct local expressions for all five seasons.
8. Season changes ecology and event availability through explicit modifiers while actual weather
   remains authoritative for immediate field conditions.
9. Historical expedition snapshots remain unchanged.
10. Desktop, mobile, domain, migration, bindings, build, and private-content checks pass.

## Delivery order

1. Freeze calendar arithmetic and naming in ADR 0079.
2. Add pure domain conversion tests with long-range property samples.
3. Add schema-54 world state and midnight schedule.
4. Add client contract, store state, header date chip, and full 13-month calendar panel.
5. Move first-region geography and seasonal expressions into versioned world content.
6. Feed season context into climate, expedition pools, and research observations.
7. Add migration and desktop/mobile smoke coverage.

All seven delivery steps are complete for the calendar and climate foundation. Versioned seasonal
encounter pools and research observations are intentionally left for the next world-content phase.

## Explicitly deferred

- accelerated world time;
- lore-era year numbering;
- moons and tides;
- season-based PvP rating resets;
- permanent evolution routes locked to a single seasonal window;
- a complete planet map;
- economic simulation between distant settlements.
