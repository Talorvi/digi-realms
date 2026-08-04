# ADR 0077 — Regional weather fronts

## Status

Accepted.

## Context

Expedition routes already generated private deterministic events and accepted preparation, but the
regions themselves were static. Weather needed to be meaningful enough to affect planning without
becoming a per-player reroll, a hidden source of unfairness, or a reason to expose future route
outcomes.

## Decision

Weather is a shared server-authoritative property of each expedition region.

- Each front occupies one deterministic six-hour world window.
- Every region has its own weighted climate profile.
- SpaceTimeDB stores the current front and schedules the next regional reconciliation.
- The public forecast contains the current front plus the next three windows.
- Forecasts disclose environmental conditions and broad effects, not generated event tone, reward,
  risk roll, or health consequence.
- Expedition generation resolves the actual front at every event timestamp.
- The run stores departure weather and every timeline node stores its own immutable weather snapshot.
- Harsh weather can increase setback pressure and hazard risk. Some conditions also improve the
  chance of recovering specific material classes.
- Preparation is applied after the weather modifier. The Weather Cloak therefore remains useful
  during strong wind, rain, cold, heat, and storms.

## Initial climates

- **Mosslight Shallows** favours soft rain, fog, and occasional heavy rain.
- **Rootglass Ravine** favours clear, dry, and mixed transitional conditions.
- **Windscar Canopy** favours strong wind and has the highest thunderstorm frequency.

## Initial weather catalog

- Clear skies
- Soft rain
- Heavy rain
- Low fog
- Strong wind
- Dry heat
- Cold snap
- Thunderstorm

## Consequences

- Players can select a departure window using visible information.
- Regions feel alive without requiring real-world weather APIs or player-specific state.
- A route crossing a front boundary can contain different weather at later events.
- Historical expedition reports remain stable after the world weather changes.
- Future region mastery, observatories, seasonal climates, species aptitudes, and camp forecasting
  upgrades can extend the same model.
