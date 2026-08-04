# G71 — regional weather fronts

## Gate

Expedition regions have shared deterministic weather, forecasts are useful without exposing future
route outcomes, and weather changes authoritative route generation.

## Acceptance evidence

- three expedition regions maintain independent persisted fronts;
- each front occupies a contiguous six-hour deterministic window;
- one scheduled transition exists for every region;
- the caller receives four forecast periods per region;
- climate profiles produce region-specific weather distributions;
- weather modifies event-tone pressure and hazard risk before preparation mitigation;
- selected weather conditions can preserve an additional matching material unit;
- departure weather is immutable on the run;
- event weather is immutable for every route node;
- unrevealed event outcomes remain private despite public weather;
- desktop and mobile display current weather, forecast periods, departure conditions, and event
  conditions;
- schema 52-to-53 preserves the player and expedition supplies and reconciles weather idempotently.

## Result

Passed.

- `pnpm verify`: 59 test files and 430 tests passed;
- dedicated expedition-weather smoke: 1/1 desktop and 1/1 mobile;
- full cross-stack smoke: 9/9 desktop, 6/6 mobile, and 1/1 unavailable backend;
- schema 52-to-53 migration preserved the fixture player and the custom 7/4 supply inventory;
- reconciliation produced exactly three weather states and three schedules and remained idempotent;
- every verified run and route event retained its immutable weather snapshot;
- server-private content remained absent from the production web bundle;
- release commit `a25a447` was pushed to `origin/main`;
- permanent Maincloud database `digital-realms-staging-talorvi` reports module
  `0.74.0-regional-weather-fronts`, schema 53, with exactly one active weather state and one scheduled
  transition for each of the three regions;
- production Vercel deployment at `https://digi-realms-web-2j65.vercel.app/` built commit `a25a447`
  and reached `READY`;
- remote generated-binding diagnostic passed 1 of 1 and the production forecast smoke exposed the
  current front plus all four forecast periods on a newly registered account.
